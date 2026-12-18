require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('../models/User');
const Passport = require('../models/Passport');

const seedDatabase = async () => {
  try {
    await connectDB(process.env.MONGO_URI);

    console.log('Clearing existing Users and Passports...');
    await Promise.all([User.deleteMany({}), Passport.deleteMany({})]);

    console.log('Creating sample users...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@passport.gov',
      password: 'AdminPassword123!',
      phone: '+1-555-0100',
      role: 'admin'
    });

    const alice = await User.create({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'UserPassword123!',
      phone: '+1-555-0101',
      role: 'user'
    });

    const bob = await User.create({
      name: 'Bob Williams',
      email: 'bob@example.com',
      password: 'UserPassword123!',
      phone: '+1-555-0102',
      role: 'user'
    });

    console.log('Creating sample passport applications...');
    await Passport.insertMany([
      {
        applicantName: 'Alice Johnson',
        dateOfBirth: new Date('1994-05-14'),
        gender: 'Female',
        email: 'alice@example.com',
        phone: '+1-555-0101',
        address: '42 Maple Street, Springfield, IL 62701',
        passportType: 'Ordinary',
        applicationDate: new Date('2026-11-10'),
        status: 'Approved',
        userId: alice._id
      },
      {
        applicantName: 'Alice Johnson',
        dateOfBirth: new Date('1994-05-14'),
        gender: 'Female',
        email: 'alice@example.com',
        phone: '+1-555-0101',
        address: '42 Maple Street, Springfield, IL 62701',
        passportType: 'Tatkal',
        applicationDate: new Date('2026-12-01'),
        status: 'Pending',
        userId: alice._id
      },
      {
        applicantName: 'Bob Williams',
        dateOfBirth: new Date('1989-09-22'),
        gender: 'Male',
        email: 'bob@example.com',
        phone: '+1-555-0102',
        address: '718 Oak Avenue, Austin, TX 78701',
        passportType: 'Official',
        applicationDate: new Date('2026-11-25'),
        status: 'Rejected',
        userId: bob._id
      },
      {
        applicantName: 'Claire Williams',
        dateOfBirth: new Date('1991-02-18'),
        gender: 'Female',
        email: 'claire.w@example.com',
        phone: '+1-555-0109',
        address: '718 Oak Avenue, Austin, TX 78701',
        passportType: 'Diplomatic',
        applicationDate: new Date('2026-12-05'),
        status: 'Pending',
        userId: bob._id
      }
    ]);

    console.log('Sample data seeded successfully!');
    console.log('Admin account: admin@passport.gov / AdminPassword123!');
    console.log('User 1 account: alice@example.com / UserPassword123!');
    console.log('User 2 account: bob@example.com / UserPassword123!');
    console.log(`Admin ID: ${adminUser._id}`);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
