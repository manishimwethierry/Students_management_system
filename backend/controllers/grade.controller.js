const Grade = require('../models/Grade');

// @desc    Add grade
// @route   POST /api/grades
// @access  Private
exports.addGrade = async (req, res) => {
  try {
    const grade = await Grade.create({ ...req.body, recordedBy: req.user._id });
    await grade.populate('student', 'firstName lastName studentId');
    await grade.populate('recordedBy', 'name');

    res.status(201).json({ success: true, message: 'Grade added successfully', data: grade });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all grades
// @route   GET /api/grades
// @access  Private
exports.getGrades = async (req, res) => {
  try {
    const { student, subject, examType, academicYear, term, class: cls, section, page = 1, limit = 10 } = req.query;

    const query = {};
    if (student) query.student = student;
    if (subject) query.subject = { $regex: subject, $options: 'i' };
    if (examType) query.examType = examType;
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    if (cls) query.class = cls;
    if (section) query.section = section;

    const total = await Grade.countDocuments(query);
    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId class section')
      .populate('recordedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: grades.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: grades,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student grades
// @route   GET /api/grades/student/:studentId
// @access  Private
exports.getStudentGrades = async (req, res) => {
  try {
    const { academicYear, term } = req.query;
    const query = { student: req.params.studentId };
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName studentId')
      .populate('recordedBy', 'name')
      .sort({ subject: 1, examType: 1 });

    // Group by subject
    const subjectMap = {};
    grades.forEach((g) => {
      if (!subjectMap[g.subject]) subjectMap[g.subject] = [];
      subjectMap[g.subject].push(g);
    });

    // Calculate overall average
    const totalPercentage = grades.reduce((sum, g) => sum + (g.marks / g.totalMarks) * 100, 0);
    const average = grades.length > 0 ? (totalPercentage / grades.length).toFixed(2) : 0;

    res.json({
      success: true,
      data: { grades, subjectMap, average },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update grade
// @route   PUT /api/grades/:id
// @access  Private
exports.updateGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('student', 'firstName lastName studentId')
      .populate('recordedBy', 'name');

    if (!grade) {
      return res.status(404).json({ success: false, message: 'Grade not found' });
    }

    res.json({ success: true, message: 'Grade updated successfully', data: grade });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete grade
// @route   DELETE /api/grades/:id
// @access  Private/Admin
exports.deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) {
      return res.status(404).json({ success: false, message: 'Grade not found' });
    }
    res.json({ success: true, message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
