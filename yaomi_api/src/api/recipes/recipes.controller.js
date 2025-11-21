// src/api/recipes/recipes.controller.js
const {
  suggestRecipes,
  suggestSubstitutes,
  calculateRecipeNutrition,
} = require('../../services/ai/geminiClient');
const { getInventoryByUserId } = require('../../data/inventoryData');

// @desc    Get recipe suggestions based on user's inventory
// @route   GET /api/recipes/suggest
// @access  Private
const getSuggestions = async (req, res) => {
  try {
    // TODO: Get userId from authenticated user
    const userId = req.query.userId || 'dummy-user-123';
    
    // Get user's inventory
    const inventory = await getInventoryByUserId(userId);
    
    if (inventory.length === 0) {
      return res.status(200).json({
        message: 'No ingredients in inventory',
        recipes: [],
      });
    }

    // Prepare preferences from query params
    const preferences = {
      dietary: req.query.dietary || 'none',
      cuisine: req.query.cuisine || 'any',
      maxTime: req.query.maxTime ? parseInt(req.query.maxTime) : null,
    };

    console.log(`Generating recipe suggestions for ${inventory.length} ingredients...`);
    
    const recipes = await suggestRecipes(inventory, preferences);

    res.status(200).json({
      message: 'Recipes suggested successfully',
      recipes,
    });
  } catch (error) {
    console.error('Error suggesting recipes:', error);
    res.status(500).json({ 
      error: 'Failed to suggest recipes',
      details: error.message,
    });
  }
};

// @desc    Get ingredient substitutions
// @route   POST /api/recipes/substitute
// @access  Private
const getSubstitutes = async (req, res) => {
  try {
    const { ingredient, reason } = req.body;
    
    if (!ingredient) {
      return res.status(400).json({ error: 'Ingredient is required' });
    }

    console.log(`Finding substitutes for: ${ingredient}`);
    
    const substitutes = await suggestSubstitutes(ingredient, reason);

    res.status(200).json({
      message: 'Substitutes found successfully',
      ingredient,
      substitutes,
    });
  } catch (error) {
    console.error('Error finding substitutes:', error);
    res.status(500).json({ 
      error: 'Failed to find substitutes',
      details: error.message,
    });
  }
};

// @desc    Calculate nutrition for a recipe
// @route   POST /api/recipes/calories
// @access  Private
const calculateCalories = async (req, res) => {
  try {
    const { recipe } = req.body;
    
    if (!recipe || !recipe.name || !recipe.ingredients) {
      return res.status(400).json({ 
        error: 'Recipe name and ingredients are required' 
      });
    }

    console.log(`Calculating nutrition for: ${recipe.name}`);
    
    const nutrition = await calculateRecipeNutrition(recipe);

    res.status(200).json({
      message: 'Nutrition calculated successfully',
      recipe: recipe.name,
      nutrition,
    });
  } catch (error) {
    console.error('Error calculating nutrition:', error);
    res.status(500).json({ 
      error: 'Failed to calculate nutrition',
      details: error.message,
    });
  }
};

// @desc    Get recipes that use near-expiry items
// @route   GET /api/recipes/expiring
// @access  Private
const getExpiringRecipes = async (req, res) => {
  try {
    const userId = req.query.userId || 'dummy-user-123';
    const daysAhead = parseInt(req.query.days) || 7;
    
    // Get inventory items expiring soon
    const { getExpiringItems } = require('../../data/inventoryData');
    const expiringItems = await getExpiringItems(userId, daysAhead);
    
    if (expiringItems.length === 0) {
      return res.status(200).json({
        message: 'No items expiring soon',
        recipes: [],
      });
    }

    console.log(`Finding recipes for ${expiringItems.length} expiring items...`);
    
    // Generate recipes focusing on expiring items
    const preferences = {
      dietary: req.query.dietary || 'none',
      cuisine: req.query.cuisine || 'any',
      priority: 'use_expiring_first',
    };
    
    const recipes = await suggestRecipes(expiringItems, preferences);

    res.status(200).json({
      message: 'Expiring item recipes suggested successfully',
      expiringItems: expiringItems.map(item => ({
        name: item.name,
        expiryDate: item.expiry_date,
      })),
      recipes,
    });
  } catch (error) {
    console.error('Error getting expiring recipes:', error);
    res.status(500).json({ 
      error: 'Failed to get expiring recipes',
      details: error.message,
    });
  }
};

module.exports = {
  getSuggestions,
  getSubstitutes,
  calculateCalories,
  getExpiringRecipes,
};
