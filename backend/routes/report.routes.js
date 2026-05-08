const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAttendanceReport,
  getGradeReport,
  getStudentReport,
} = require('../controllers/report.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/attendance', getAttendanceReport);
router.get('/grades', getGradeReport);
router.get('/student/:studentId', getStudentReport);

module.exports = router;
