const express = require('express');
const {
  createPassport,
  getMyPassports,
  getPassportById,
  updatePassport,
  deletePassport
} = require('../controllers/passportController');
const { isAuthenticated } = require('../middleware/authMiddleware');

const router = express.Router();

// All passport routes require an authenticated session
router.use(isAuthenticated);

router.post('/', createPassport);
router.get('/', getMyPassports);
router.get('/:id', getPassportById);
router.put('/:id', updatePassport);
router.delete('/:id', deletePassport);

module.exports = router;
