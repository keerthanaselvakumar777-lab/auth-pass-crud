const express = require('express');
const {
  getAllUsers,
  getAllPassports,
  updatePassportStatus,
  adminDeletePassport
} = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// All admin routes require authentication AND admin role
router.use(isAuthenticated, isAdmin);

router.get('/users', getAllUsers);
router.get('/passports', getAllPassports);
router.put('/passports/:id/status', updatePassportStatus);
router.delete('/passports/:id', adminDeletePassport);

module.exports = router;
