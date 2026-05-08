const express = require('express');
const router = express.Router();
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getClasses,
} = require('../controllers/student.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/classes', getClasses);
router.route('/').get(getStudents).post(createStudent);
router
  .route('/:id')
  .get(getStudent)
  .put(updateStudent)
  .delete(authorize('admin'), deleteStudent);

module.exports = router;
