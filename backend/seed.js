/**
 * Database Seeder
 * Run: node seed.js
 * Creates a default admin user and sample data
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin user
    const existingAdmin = await User.findOne({ email: 'admin@school.com' });
    if (!existingAdmin) {
      await User.create({
        name: 'System Admin',
        email: 'admin@school.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin user created: admin@school.com / admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create teacher user
    const existingTeacher = await User.findOne({ email: 'teacher@school.com' });
    if (!existingTeacher) {
      await User.create({
        name: 'John Teacher',
        email: 'teacher@school.com',
        password: 'teacher123',
        role: 'teacher',
      });
      console.log('✅ Teacher user created: teacher@school.com / teacher123');
    }

    // Create sample students
    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      const sampleStudents = [
        { studentId: 'STU20240001', firstName: 'Alice', lastName: 'Johnson', email: 'alice@student.com', dateOfBirth: '2008-03-15', gender: 'Female', class: '10', section: 'A', phone: '555-0101', guardianName: 'Bob Johnson', guardianPhone: '555-0100' },
        { studentId: 'STU20240002', firstName: 'Bob', lastName: 'Smith', email: 'bob@student.com', dateOfBirth: '2008-07-22', gender: 'Male', class: '10', section: 'A', phone: '555-0102', guardianName: 'Mary Smith', guardianPhone: '555-0103' },
        { studentId: 'STU20240003', firstName: 'Carol', lastName: 'Davis', email: 'carol@student.com', dateOfBirth: '2009-01-10', gender: 'Female', class: '9', section: 'B', phone: '555-0104', guardianName: 'Tom Davis', guardianPhone: '555-0105' },
        { studentId: 'STU20240004', firstName: 'David', lastName: 'Wilson', email: 'david@student.com', dateOfBirth: '2009-05-18', gender: 'Male', class: '9', section: 'B', phone: '555-0106', guardianName: 'Sue Wilson', guardianPhone: '555-0107' },
        { studentId: 'STU20240005', firstName: 'Emma', lastName: 'Brown', email: 'emma@student.com', dateOfBirth: '2007-11-30', gender: 'Female', class: '11', section: 'A', phone: '555-0108', guardianName: 'Jack Brown', guardianPhone: '555-0109' },
      ];
      await Student.insertMany(sampleStudents);
      console.log(`✅ ${sampleStudents.length} sample students created`);
    } else {
      console.log(`ℹ️  ${studentCount} students already exist`);
    }

    console.log('\n🎉 Seeding complete!');
    console.log('📌 Login credentials:');
    console.log('   Admin:   admin@school.com / admin123');
    console.log('   Teacher: teacher@school.com / teacher123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
};

seed();
