const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask } = require('../controllers/taskController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const { validateTaskCreate, validateTaskUpdate } = require('../middleware/validateMiddleware');

router.get('/', authenticate, getTasks);
router.post('/', authenticate, requireAdmin, validateTaskCreate, createTask);
router.patch('/:id', authenticate, validateTaskUpdate, updateTask);

module.exports = router;
