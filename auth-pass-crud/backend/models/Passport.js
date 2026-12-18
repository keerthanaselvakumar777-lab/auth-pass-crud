const mongoose = require('mongoose');

const PASSPORT_TYPES = ['Ordinary', 'Official', 'Diplomatic', 'Tatkal'];
const APPLICATION_STATUSES = ['Pending', 'Approved', 'Rejected'];
const GENDERS = ['Male', 'Female', 'Other'];

const passportSchema = new mongoose.Schema(
  {
    applicantName: {
      type: String,
      required: [true, 'Applicant name is required'],
      trim: true,
      minlength: [2, 'Applicant name must be at least 2 characters'],
      maxlength: [100, 'Applicant name cannot exceed 100 characters']
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required']
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: {
        values: GENDERS,
        message: 'Gender must be Male, Female, or Other'
      }
    },
    email: {
      type: String,
      required: [true, 'Applicant email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number']
    },
    address: {
      type: String,
      required: [true, 'Residential address is required'],
      trim: true,
      minlength: [5, 'Address must be at least 5 characters'],
      maxlength: [300, 'Address cannot exceed 300 characters']
    },
    passportType: {
      type: String,
      required: [true, 'Passport type is required'],
      enum: {
        values: PASSPORT_TYPES,
        message: 'Passport type must be Ordinary, Official, Diplomatic, or Tatkal'
      }
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      required: true
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Pending, Approved, or Rejected'
      },
      default: 'Pending'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Passport', passportSchema);
module.exports.PASSPORT_TYPES = PASSPORT_TYPES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
module.exports.GENDERS = GENDERS;
