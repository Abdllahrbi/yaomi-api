// src/api/inventory/inventory.routes.js
const express = require('express');
const {
  getInventory,
  getExpiring,
  addItem,
  updateItem,
  deleteItem,
} = require('./inventory.controller');
const { verifyToken, optionalAuth } = require('../../middleware/auth.middleware');

const router = express.Router();

// All inventory routes are protected
router.get('/', optionalAuth, getInventory);
router.get('/expiring', optionalAuth, getExpiring);
router.post('/', optionalAuth, addItem);
router.put('/:id', optionalAuth, updateItem);
router.delete('/:id', optionalAuth, deleteItem);

module.exports = router;
