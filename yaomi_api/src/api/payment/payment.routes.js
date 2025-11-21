// src/api/payment/payment.routes.js
const express = require('express');
const {
  createPayment,
  handleCallback,
  verifyTransaction,
  processRefund,
} = require('./payment.controller');

const router = express.Router();

// Create payment page
router.post('/create', createPayment);

// Payment callback (called by PayTabs)
router.post('/callback', handleCallback);

// Verify transaction status
router.get('/verify/:tranRef', verifyTransaction);

// Process refund (admin only)
router.post('/refund', processRefund);

module.exports = router;
