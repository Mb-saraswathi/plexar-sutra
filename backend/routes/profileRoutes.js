const express = require('express');
const router = express.Router();
const { getProfiles, updateProfile } = require('../controllers/profileController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateProfileUpdate } = require('../middleware/validateMiddleware');

router.get('/', authenticate, getProfiles);
router.patch('/:id', authenticate, validateProfileUpdate, updateProfile);

module.exports = router;
