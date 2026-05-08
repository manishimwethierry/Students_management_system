const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    examType: {
      type: String,
      enum: ['Quiz', 'Midterm', 'Final', 'Assignment', 'Project', 'Practical'],
      required: true,
    },
    marks: {
      type: Number,
      required: [true, 'Marks are required'],
      min: 0,
    },
    totalMarks: {
      type: Number,
      required: [true, 'Total marks are required'],
      min: 1,
    },
    grade: {
      type: String,
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
    },
    term: {
      type: String,
      enum: ['Term 1', 'Term 2', 'Term 3', 'Full Year'],
      required: true,
    },
    class: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-calculate letter grade before saving
gradeSchema.pre('save', function (next) {
  const percentage = (this.marks / this.totalMarks) * 100;
  if (percentage >= 90) this.grade = 'A+';
  else if (percentage >= 80) this.grade = 'A';
  else if (percentage >= 70) this.grade = 'B';
  else if (percentage >= 60) this.grade = 'C';
  else if (percentage >= 50) this.grade = 'D';
  else this.grade = 'F';
  next();
});

// Virtual for percentage
gradeSchema.virtual('percentage').get(function () {
  return ((this.marks / this.totalMarks) * 100).toFixed(2);
});

gradeSchema.set('toJSON', { virtuals: true });
gradeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Grade', gradeSchema);
