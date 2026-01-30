/**
 * Authentication Middleware
 * JWT token validation and role-based access control
 */

const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

/**
 * Verify JWT token
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_change_this', (err, user) => {
      if (err) {
        logger.warn(`✗ Invalid token: ${err.message}`);
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired token',
        });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    logger.error(`✗ Authentication error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Authentication error',
    });
  }
};

/**
 * Authorize based on role
 */
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - user not authenticated',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(`✗ Access denied for role: ${req.user.role}`);
      return res.status(403).json({
        success: false,
        message: `Access denied - requires one of roles: ${allowedRoles.join(', ')}`,
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRole,
};
