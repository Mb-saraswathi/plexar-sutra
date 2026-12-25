const express = require('express');
const router = express.Router();
const { getLatestAnnouncement, createAnnouncement } = require('../controllers/announcementController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const { validateAnnouncement } = require('../middleware/validateMiddleware');

router.get('/', authenticate, getLatestAnnouncement);
router.post('/', authenticate, requireAdmin, validateAnnouncement, createAnnouncement);

module.exports = router;
