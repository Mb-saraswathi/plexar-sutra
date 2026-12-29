const express = require('express');
const router = express.Router();
const { getWorks, getWorkById, createUploadUrl, createWork, updateWork, deleteWork } = require('../controllers/workController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateWorkCreate, validateWorkUpdate } = require('../middleware/validateMiddleware');

router.get('/', authenticate, getWorks);
router.get('/:id', authenticate, getWorkById);
router.post('/upload-url', authenticate, createUploadUrl);
router.post('/', authenticate, validateWorkCreate, createWork);
router.patch('/:id', authenticate, validateWorkUpdate, updateWork);
router.delete('/:id', authenticate, deleteWork);

module.exports = router;
