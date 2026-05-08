const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// @desc    Mark attendance
// @route   POST /api/attendance
// @access  Private
exports.markAttendance = async (req, res) => {
  try {
    const { date, class: cls, section, subject, records } = req.body;

    // Check if attendance already marked
    const existing = await Attendance.findOne({
      date: new Date(date),
      class: cls,
      section,
      subject: subject || null,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Attendance already marked for this class/section/date',
      });
    }

    const attendance = await Attendance.create({
      date,
      class: cls,
      section,
      subject,
      records,
      markedBy: req.user._id,
    });

    await attendance.populate('records.student', 'firstName lastName studentId');
    await attendance.populate('markedBy', 'name');

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private
exports.updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('records.student', 'firstName lastName studentId')
      .populate('markedBy', 'name');

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    res.json({ success: true, message: 'Attendance updated successfully', data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
exports.getAttendance = async (req, res) => {
  try {
    const { class: cls, section, date, startDate, endDate, subject, page = 1, limit = 10 } = req.query;

    const query = {};
    if (cls) query.class = cls;
    if (section) query.section = section;
    if (subject) query.subject = subject;
    if (date) {
      query.date = new Date(date);
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const total = await Attendance.countDocuments(query);
    const records = await Attendance.find(query)
      .populate('records.student', 'firstName lastName studentId')
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: records.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student attendance summary
// @route   GET /api/attendance/student/:studentId
// @access  Private
exports.getStudentAttendance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateQuery = {};
    if (startDate) dateQuery.$gte = new Date(startDate);
    if (endDate) dateQuery.$lte = new Date(endDate);

    const query = { 'records.student': req.params.studentId };
    if (Object.keys(dateQuery).length) query.date = dateQuery;

    const records = await Attendance.find(query)
      .populate('records.student', 'firstName lastName studentId')
      .sort({ date: -1 });

    // Calculate summary
    let present = 0, absent = 0, late = 0, excused = 0;
    records.forEach((rec) => {
      const studentRecord = rec.records.find(
        (r) => r.student._id.toString() === req.params.studentId
      );
      if (studentRecord) {
        if (studentRecord.status === 'Present') present++;
        else if (studentRecord.status === 'Absent') absent++;
        else if (studentRecord.status === 'Late') late++;
        else if (studentRecord.status === 'Excused') excused++;
      }
    });

    const total = present + absent + late + excused;
    const attendanceRate = total > 0 ? (((present + late) / total) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      data: {
        records,
        summary: { present, absent, late, excused, total, attendanceRate },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private/Admin
exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
