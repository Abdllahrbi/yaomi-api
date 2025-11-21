// src/api/auth/auth.routes.js
const express = require('express');
const { register, login, getProfile } = require('./auth.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', verifyToken, getProfile);

module.exports = router;
