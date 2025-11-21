// src/api/recipes/recipes.routes.js
const express = require('express');
const {
  getSuggestions,
  getSubstitutes,
  calculateCalories,
  getExpiringRecipes,
} = require('./recipes.controller');

const router = express.Router();

// Get recipe suggestions based on inventory
router.get('/suggest', getSuggestions);

// Get recipes that use expiring items
router.get('/expiring', getExpiringRecipes);

// Get ingredient substitutions
router.post('/substitute', getSubstitutes);

// Calculate recipe nutrition
router.post('/calories', calculateCalories);

module.exports = router;
