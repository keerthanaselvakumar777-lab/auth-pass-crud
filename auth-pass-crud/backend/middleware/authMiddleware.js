/**
 * Ensures the request has an active authenticated Passport session.
 */
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Authentication required. Please log in.'
  });
};

/**
 * Role-based authorization middleware factory.
 * Example: authorizeRoles('admin')
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.'
    });
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You do not have permission to perform this action.'
    });
  }

  return next();
};

const isAdmin = authorizeRoles('admin');

module.exports = {
  isAuthenticated,
  authorizeRoles,
  isAdmin
};
