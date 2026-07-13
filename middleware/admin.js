const { ROLES } = require('../utils/constants');

/**
 * Middleware to restrict access to Admin users only
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === ROLES.ADMIN) {
    return next();
  }

  // Handle unauthorized access based on path type
  if (req.originalUrl.startsWith('/api')) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Admin role required'
    });
  }

  // Redirect to home page or custom error page if accessing web view
  req.flash = { type: 'danger', message: 'Access denied: Admin role required' }; // Placeholder for flash msg if any
  return res.status(403).render('404', { 
    message: 'Access Denied. You do not have permission to access this page.' 
  });
};

module.exports = admin;
