const Passport = require('../models/Passport');
const { PASSPORT_TYPES, GENDERS } = require('../models/Passport');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

const validatePassportPayload = (body) => {
  const {
    applicantName,
    dateOfBirth,
    gender,
    email,
    phone,
    address,
    passportType
  } = body;

  if (!applicantName || !dateOfBirth || !gender || !email || !phone || !address || !passportType) {
    return 'All required passport application fields must be provided';
  }

  if (String(applicantName).trim().length < 2) {
    return 'Applicant name must be at least 2 characters';
  }

  const parsedDob = new Date(dateOfBirth);
  if (Number.isNaN(parsedDob.getTime())) {
    return 'Please provide a valid date of birth';
  }
  if (parsedDob > new Date()) {
    return 'Date of birth cannot be in the future';
  }

  if (!GENDERS.includes(gender)) {
    return 'Gender must be Male, Female, or Other';
  }

  if (!EMAIL_REGEX.test(String(email).toLowerCase().trim())) {
    return 'Please provide a valid email address';
  }

  if (!PHONE_REGEX.test(String(phone).trim())) {
    return 'Please provide a valid phone number';
  }

  if (String(address).trim().length < 5) {
    return 'Residential address must be at least 5 characters';
  }

  if (!PASSPORT_TYPES.includes(passportType)) {
    return `Passport type must be one of: ${PASSPORT_TYPES.join(', ')}`;
  }

  return null;
};

/**
 * POST /api/passports
 * Creates a new passport application owned by the logged-in user.
 */
const createPassport = async (req, res, next) => {
  try {
    const validationError = validatePassportPayload(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const {
      applicantName,
      dateOfBirth,
      gender,
      email,
      phone,
      address,
      passportType,
      applicationDate
    } = req.body;

    const application = await Passport.create({
      applicantName: String(applicantName).trim(),
      dateOfBirth: new Date(dateOfBirth),
      gender,
      email: String(email).toLowerCase().trim(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      passportType,
      applicationDate: applicationDate ? new Date(applicationDate) : new Date(),
      status: 'Pending',
      userId: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: 'Passport application submitted successfully',
      application
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/passports
 * Returns all passport applications belonging to the logged-in user plus counts.
 */
const getMyPassports = async (req, res, next) => {
  try {
    const applications = await Passport.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    const stats = applications.reduce(
      (acc, app) => {
        acc.total += 1;
        if (app.status === 'Pending') acc.pending += 1;
        else if (app.status === 'Approved') acc.approved += 1;
        else if (app.status === 'Rejected') acc.rejected += 1;
        return acc;
      },
      { total: 0, pending: 0, approved: 0, rejected: 0 }
    );

    return res.status(200).json({
      success: true,
      count: applications.length,
      stats,
      applications
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/passports/:id
 * Returns a single passport application if owned by the user or requested by an admin.
 */
const getPassportById = async (req, res, next) => {
  try {
    const application = await Passport.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Passport application not found'
      });
    }

    const isOwner = application.userId.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own passport applications.'
      });
    }

    return res.status(200).json({
      success: true,
      application
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/passports/:id
 * Updates a passport application.
 * Regular users can only edit their own Pending applications.
 * Admins can edit any application's details.
 */
const updatePassport = async (req, res, next) => {
  try {
    const application = await Passport.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Passport application not found'
      });
    }

    const isOwner = application.userId.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own passport applications.'
      });
    }

    if (!isAdminUser && application.status !== 'Pending') {
      return res.status(403).json({
        success: false,
        message: `Cannot edit an application that is already ${application.status}`
      });
    }

    const validationError = validatePassportPayload({
      applicantName: req.body.applicantName ?? application.applicantName,
      dateOfBirth: req.body.dateOfBirth ?? application.dateOfBirth,
      gender: req.body.gender ?? application.gender,
      email: req.body.email ?? application.email,
      phone: req.body.phone ?? application.phone,
      address: req.body.address ?? application.address,
      passportType: req.body.passportType ?? application.passportType
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const editableFields = [
      'applicantName',
      'dateOfBirth',
      'gender',
      'email',
      'phone',
      'address',
      'passportType',
      'applicationDate'
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'email') {
          application[field] = String(req.body[field]).toLowerCase().trim();
        } else if (field === 'dateOfBirth' || field === 'applicationDate') {
          application[field] = new Date(req.body[field]);
        } else if (typeof req.body[field] === 'string') {
          application[field] = req.body[field].trim();
        } else {
          application[field] = req.body[field];
        }
      }
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: 'Passport application updated successfully',
      application
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/passports/:id
 * Deletes a passport application.
 * Regular users can only delete their own Pending applications.
 */
const deletePassport = async (req, res, next) => {
  try {
    const application = await Passport.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Passport application not found'
      });
    }

    const isOwner = application.userId.toString() === req.user._id.toString();
    const isAdminUser = req.user.role === 'admin';

    if (!isOwner && !isAdminUser) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own passport applications.'
      });
    }

    if (!isAdminUser && application.status !== 'Pending') {
      return res.status(403).json({
        success: false,
        message: `Cannot delete an application that is already ${application.status}`
      });
    }

    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Passport application deleted successfully'
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createPassport,
  getMyPassports,
  getPassportById,
  updatePassport,
  deletePassport
};
