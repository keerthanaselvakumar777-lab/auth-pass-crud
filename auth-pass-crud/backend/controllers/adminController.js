const User = require('../models/User');
const Passport = require('../models/Passport');
const { APPLICATION_STATUSES } = require('../models/Passport');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/admin/users
 * Returns all registered users (without passwords).
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    // Aggregate passport counts per user
    const counts = await Passport.aggregate([
      { $group: { _id: '$userId', totalApplications: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.totalApplications]));

    const enrichedUsers = users.map((u) => ({
      ...u.toSafeObject(),
      totalApplications: countMap.get(u._id.toString()) || 0
    }));

    return res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      users: enrichedUsers
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/passports
 * Returns all passport applications with optional search & status filters,
 * plus system-wide dashboard statistics.
 */
const getAllPassports = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (search && String(search).trim() !== '') {
      filter.applicantName = {
        $regex: escapeRegex(String(search).trim()),
        $options: 'i'
      };
    }

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Must be one of: ${APPLICATION_STATUSES.join(', ')}`
        });
      }
      filter.status = status;
    }

    const [applications, totalUsers, statusAgg] = await Promise.all([
      Passport.find(filter)
        .populate('userId', 'name email phone role')
        .sort({ createdAt: -1 }),
      User.countDocuments(),
      Passport.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const stats = {
      totalUsers,
      totalApplications: 0,
      pendingApplications: 0,
      approvedApplications: 0,
      rejectedApplications: 0
    };

    statusAgg.forEach((item) => {
      stats.totalApplications += item.count;
      if (item._id === 'Pending') stats.pendingApplications = item.count;
      else if (item._id === 'Approved') stats.approvedApplications = item.count;
      else if (item._id === 'Rejected') stats.rejectedApplications = item.count;
    });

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
 * PUT /api/admin/passports/:id/status
 * Updates the approval status (Pending / Approved / Rejected) of a passport application.
 */
const updatePassportStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`
      });
    }

    const application = await Passport.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone role');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Passport application not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      application
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/admin/passports/:id
 * Deletes any passport application by ID.
 */
const adminDeletePassport = async (req, res, next) => {
  try {
    const application = await Passport.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Passport application not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Passport application deleted by administrator'
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllUsers,
  getAllPassports,
  updatePassportStatus,
  adminDeletePassport
};
