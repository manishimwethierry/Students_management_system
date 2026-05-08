const express = require('express');
const router = express.Router();
const {
  markAttendance,
  updateAttendance,
  getAttendance,
  getStudentAttendance,
  deleteAttendance,
} = require('../controllers/attendance.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.use(protect);

router.route('/').get(getAttendance).post(markAttendance);
router.get('/student/:studentId', getStudentAttendance);
router
  .route('/:id')
  .put(updateAttendance)
  .delete(authorize('admin'), deleteAttendance);

module.exports = router;
