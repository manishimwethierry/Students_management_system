const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

// @desc    Dashboard summary stats
// @route   GET /api/reports/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments({ status: 'Active' });
    const totalClasses = (await Student.distinct('class')).length;

    // Today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await Attendance.find({
      date: { $gte: today, $lt: tomorrow },
    });

    let presentToday = 0, absentToday = 0;
    todayAttendance.forEach((att) => {
      att.records.forEach((r) => {
        if (r.status === 'Present' || r.status === 'Late') presentToday++;
        else if (r.status === 'Absent') absentToday++;
      });
    });

    // Recent grades average
    const recentGrades = await Grade.find().sort({ createdAt: -1 }).limit(100);
    const avgGrade =
      recentGrades.length > 0
        ? (
            recentGrades.reduce((sum, g) => sum + (g.marks / g.totalMarks) * 100, 0) /
            recentGrades.length
          ).toFixed(2)
        : 0;

    // Students by class
    const studentsByClass = await Student.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$class', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Students by gender
    const studentsByGender = await Student.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$gender', count: { $sum: 1 } } },
    ]);

    // Grade distribution
    const gradeDistribution = await Grade.aggregate([
      { $group: { _id: '$grade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalClasses,
        presentToday,
        absentToday,
        avgGrade,
        studentsByClass,
        studentsByGender,
        gradeDistribution,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Class attendance report
// @route   GET /api/reports/attendance
// @access  Private
exports.getAttendanceReport = async (req, res) => {
  try {
    const { class: cls, section, startDate, endDate } = req.query;

    const dateQuery = {};
    if (startDate) dateQuery.$gte = new Date(startDate);
    if (endDate) dateQuery.$lte = new Date(endDate);

    const matchQuery = {};
    if (cls) matchQuery.class = cls;
    if (section) matchQuery.section = section;
    if (Object.keys(dateQuery).length) matchQuery.date = dateQuery;

    const attendanceData = await Attendance.find(matchQuery)
      .populate('records.student', 'firstName lastName studentId')
      .sort({ date: 1 });

    // Build per-student summary
    const studentSummary = {};
    attendanceData.forEach((att) => {
      att.records.forEach((r) => {
        const sid = r.student._id.toString();
        if (!studentSummary[sid]) {
          studentSummary[sid] = {
            student: r.student,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
            total: 0,
          };
        }
        studentSummary[sid].total++;
        if (r.status === 'Present') studentSummary[sid].present++;
        else if (r.status === 'Absent') studentSummary[sid].absent++;
        else if (r.status === 'Late') studentSummary[sid].late++;
        else if (r.status === 'Excused') studentSummary[sid].excused++;
      });
    });

    const summary = Object.values(studentSummary).map((s) => ({
      ...s,
      attendanceRate: s.total > 0 ? (((s.present + s.late) / s.total) * 100).toFixed(2) : 0,
    }));

    res.json({ success: true, data: { attendanceData, summary } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Grade report by class
// @route   GET /api/reports/grades
// @access  Private
exports.getGradeReport = async (req, res) => {
  try {
    const { class: cls, section, academicYear, term, subject } = req.query;

    const query = {};
    if (cls) query.class = cls;
    if (section) query.section = section;
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    if (subject) query.subject = { $regex: subject, $options: 'i' };

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId class section')
      .sort({ 'student.lastName': 1, subject: 1 });

    // Subject-wise averages
    const subjectAverages = await Grade.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$subject',
          avgMarks: { $avg: { $multiply: [{ $divide: ['$marks', '$totalMarks'] }, 100] } },
          count: { $sum: 1 },
          passCount: {
            $sum: {
              $cond: [{ $gte: [{ $divide: ['$marks', '$totalMarks'] }, 0.5] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data: { grades, subjectAverages } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Student full report card
// @route   GET /api/reports/student/:studentId
// @access  Private
exports.getStudentReport = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const { academicYear, term } = req.query;
    const gradeQuery = { student: req.params.studentId };
    if (academicYear) gradeQuery.academicYear = academicYear;
    if (term) gradeQuery.term = term;

    const grades = await Grade.find(gradeQuery).sort({ subject: 1 });
    const attendanceRecords = await Attendance.find({
      'records.student': req.params.studentId,
    }).sort({ date: -1 });

    let present = 0, absent = 0, late = 0, excused = 0;
    attendanceRecords.forEach((att) => {
      const rec = att.records.find((r) => r.student.toString() === req.params.studentId);
      if (rec) {
        if (rec.status === 'Present') present++;
        else if (rec.status === 'Absent') absent++;
        else if (rec.status === 'Late') late++;
        else if (rec.status === 'Excused') excused++;
      }
    });

    const totalDays = present + absent + late + excused;
    const attendanceRate = totalDays > 0 ? (((present + late) / totalDays) * 100).toFixed(2) : 0;

    const totalPercentage = grades.reduce((sum, g) => sum + (g.marks / g.totalMarks) * 100, 0);
    const avgGrade = grades.length > 0 ? (totalPercentage / grades.length).toFixed(2) : 0;

    res.json({
      success: true,
      data: {
        student,
        grades,
        attendance: { present, absent, late, excused, total: totalDays, attendanceRate },
        avgGrade,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
