// src/api/notifications/notifications.routes.js
const express = require('express');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification,
} = require('./notifications.controller');
const { optionalAuth } = require('../../middleware/auth.middleware');

const router = express.Router();

// Get all notifications
router.get('/', optionalAuth, getNotifications);

// Mark notification as read
router.put('/:id/read', optionalAuth, markAsRead);

// Mark all notifications as read
router.put('/read-all', optionalAuth, markAllAsRead);

// Delete notification
router.delete('/:id', optionalAuth, deleteNotification);

// Create notification (for testing)
router.post('/', optionalAuth, createNotification);

module.exports = router;
