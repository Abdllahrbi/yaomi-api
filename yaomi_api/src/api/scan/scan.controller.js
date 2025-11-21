// src/api/scan/scan.controller.js
const multer = require('multer');
const {
  analyzeProductImage,
  analyzeMealImage,
  checkHalalAndSafety,
} = require('../../services/ai/geminiClient');
const { addInventoryItem } = require('../../data/inventoryData');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// @desc    Scan a product image and add to inventory
// @route   POST /api/scan/image
// @access  Private
const scanImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    console.log('Analyzing product image with Gemini AI...');
    
    // Analyze image with Gemini
    const productData = await analyzeProductImage(req.file.buffer);
    
    // Calculate expiry date
    let expiryDate = null;
    if (productData.expiryEstimate) {
      const days = parseInt(productData.expiryEstimate);
      expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + days);
    }

    // Prepare response
    const result = {
      name: productData.name,
      name_ar: productData.name_ar,
      category: productData.category,
      quantity: productData.quantity || 1,
      unit: productData.unit || 'piece',
      calories: productData.calories,
      protein: productData.protein,
      carbs: productData.carbs,
      fat: productData.fat,
      estimatedExpiry: expiryDate ? expiryDate.toISOString() : null,
      description: productData.description,
      isHalal: productData.isHalal,
      allergens: productData.allergens,
      storageAdvice: productData.storageAdvice,
    };

    // Optionally auto-add to inventory if userId is provided
    if (req.body.autoAdd === 'true' && req.body.userId) {
      const inventoryItem = {
        user_id: req.body.userId,
        name: result.name,
        quantity: result.quantity,
        unit: result.unit,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
        expiry_date: result.estimatedExpiry,
        category: result.category,
      };
      
      const savedItem = await addInventoryItem(inventoryItem);
      result.inventoryItemId = savedItem.id;
    }

    res.status(200).json({
      message: 'Image analyzed successfully',
      result,
    });
  } catch (error) {
    console.error('Error scanning image:', error);
    res.status(500).json({ 
      error: 'Failed to analyze image',
      details: error.message,
    });
  }
};

// @desc    Analyze a meal from restaurant
// @route   POST /api/scan/meal
// @access  Private
const scanMeal = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    console.log('Analyzing meal image with Gemini AI...');
    
    const mealData = await analyzeMealImage(req.file.buffer);

    res.status(200).json({
      message: 'Meal analyzed successfully',
      result: mealData,
    });
  } catch (error) {
    console.error('Error analyzing meal:', error);
    res.status(500).json({ 
      error: 'Failed to analyze meal',
      details: error.message,
    });
  }
};

// @desc    Check if product is Halal and safe
// @route   POST /api/scan/halal
// @access  Private
const scanHalal = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    console.log('Checking halal status with Gemini AI...');
    
    const safetyData = await checkHalalAndSafety(req.file.buffer);

    res.status(200).json({
      message: 'Product safety checked successfully',
      result: safetyData,
    });
  } catch (error) {
    console.error('Error checking halal status:', error);
    res.status(500).json({ 
      error: 'Failed to check halal status',
      details: error.message,
    });
  }
};

module.exports = {
  upload,
  scanImage,
  scanMeal,
  scanHalal,
};
