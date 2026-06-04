const express = require('express');
const router = express.Router();
const { login, register, logout, getSession } = require('../controllers/authController');

router.post('/login', login);
router.post('/register', register);
router.get('/logout', logout);
router.get('/session', getSession);

module.exports = router;
