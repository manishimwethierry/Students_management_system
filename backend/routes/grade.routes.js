const express = require('express');
const router = express.Router();
const {
  addGrade,
  getGrades,
  getStudentGrades,
  updateGrade,
  deleteGrade,
} = require('../controllers/grade.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.use(protect);

router.route('/').get(getGrades).post(addGrade);
router.get('/student/:studentId', getStudentGrades);
router
  .route('/:id')
  .put(updateGrade)
  .delete(authorize('admin'), deleteGrade);

module.exports = router;
