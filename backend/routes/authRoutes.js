const express = require('express');
const router = express.Router();
const { login, signup, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateLogin, validateSignup } = require('../middleware/validateMiddleware');

router.post('/login', validateLogin, login);
router.post('/signup', validateSignup, signup);
router.get('/me', authenticate, getMe);

module.exports = router;
