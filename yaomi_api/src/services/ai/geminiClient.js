// src/services/ai/geminiClient.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Analyze food image and extract product information
 * @param {Buffer|string} imageData - Image buffer or base64 string
 * @returns {Object} Analyzed product data
 */
async function analyzeProductImage(imageData) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are an expert nutritionist and food analyst. Analyze this food product image and provide detailed information in JSON format.

Return ONLY a valid JSON object (no markdown, no extra text) with the following structure:
{
  "name": "Product name in English",
  "name_ar": "اسم المنتج بالعربية",
  "category": "food category (e.g., fruits, dairy, vegetables, meat, snacks)",
  "quantity": estimated quantity as a number,
  "unit": "unit of measurement (e.g., pieces, kg, liters, grams)",
  "calories": estimated calories per 100g or per unit,
  "protein": protein in grams per 100g,
  "carbs": carbohydrates in grams per 100g,
  "fat": fat in grams per 100g,
  "expiryEstimate": estimated shelf life in days from today,
  "description": "Brief description",
  "isHalal": true/false/null (if identifiable),
  "allergens": ["list of potential allergens"],
  "storageAdvice": "How to store this product"
}

Be as accurate as possible. If you cannot determine a value, use null or appropriate defaults.
    `.trim();

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData.toString('base64'),
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Try to parse JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }
    
    const productData = JSON.parse(jsonMatch[0]);
    return productData;
  } catch (error) {
    console.error('Error analyzing product image:', error);
    throw new Error(`Failed to analyze image: ${error.message}`);
  }
}

/**
 * Analyze restaurant meal image
 * @param {Buffer|string} imageData - Image buffer or base64 string
 * @returns {Object} Meal analysis data
 */
async function analyzeMealImage(imageData) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are a professional nutritionist analyzing a restaurant meal. Examine this food image carefully.

Return ONLY a valid JSON object with:
{
  "dishType": "main course/appetizer/dessert/etc",
  "dishName": "estimated dish name",
  "ingredients": ["list", "of", "visible", "ingredients"],
  "estimatedWeight": weight in grams,
  "calories": estimated total calories,
  "protein": estimated protein in grams,
  "carbs": estimated carbs in grams,
  "fat": estimated fat in grams,
  "portionSize": "small/medium/large",
  "healthScore": rating from 1-10,
  "suggestions": "healthier alternatives or tips"
}
    `.trim();

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData.toString('base64'),
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }
    
    const mealData = JSON.parse(jsonMatch[0]);
    return mealData;
  } catch (error) {
    console.error('Error analyzing meal image:', error);
    throw new Error(`Failed to analyze meal: ${error.message}`);
  }
}

/**
 * Check if product is Halal and detect harmful ingredients
 * @param {Buffer|string} imageData - Image of product label/ingredients
 * @returns {Object} Halal status and safety info
 */
async function checkHalalAndSafety(imageData) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are a food safety expert and Islamic dietary law specialist. Analyze this product label/ingredients image.

Return ONLY a valid JSON object:
{
  "isHalal": true/false/uncertain,
  "halalReason": "explanation in Arabic and English",
  "nonHalalIngredients": ["list of non-halal ingredients found"],
  "harmfulIngredients": ["list of potentially harmful ingredients"],
  "allergens": ["list of allergens"],
  "preservatives": ["list of preservatives"],
  "additives": ["list of E-numbers or additives"],
  "healthWarnings": ["any health concerns"],
  "overallSafety": "safe/caution/avoid",
  "recommendation": "Your professional recommendation"
}
    `.trim();

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData.toString('base64'),
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }
    
    const safetyData = JSON.parse(jsonMatch[0]);
    return safetyData;
  } catch (error) {
    console.error('Error checking halal status:', error);
    throw new Error(`Failed to check halal status: ${error.message}`);
  }
}

/**
 * Generate recipe suggestions based on available ingredients
 * @param {Array} ingredients - List of available ingredients
 * @param {Object} preferences - User preferences (dietary restrictions, cuisine type, etc.)
 * @returns {Array} List of recipe suggestions
 */
async function suggestRecipes(ingredients, preferences = {}) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const ingredientsList = ingredients.map(i => `- ${i.name} (${i.quantity} ${i.unit})`).join('\n');
    
    const prompt = `
You are a professional chef. Given these ingredients:

${ingredientsList}

User preferences:
- Dietary restrictions: ${preferences.dietary || 'none'}
- Cuisine preference: ${preferences.cuisine || 'any'}
- Cooking time: ${preferences.maxTime || 'any'} minutes

Suggest 3 delicious recipes that can be made with these ingredients. Return ONLY a valid JSON array:
[
  {
    "name": "Recipe name",
    "name_ar": "اسم الوصفة بالعربية",
    "ingredients": ["ingredient1: amount", "ingredient2: amount"],
    "missingIngredients": ["any ingredients not in the list"],
    "instructions": ["step 1", "step 2", "step 3"],
    "prepTime": minutes as number,
    "cookTime": minutes as number,
    "servings": number,
    "calories": estimated calories per serving,
    "difficulty": "easy/medium/hard",
    "tips": "cooking tips"
  }
]
    `.trim();

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON array from Gemini response');
    }
    
    const recipes = JSON.parse(jsonMatch[0]);
    return recipes;
  } catch (error) {
    console.error('Error suggesting recipes:', error);
    throw new Error(`Failed to suggest recipes: ${error.message}`);
  }
}

/**
 * Suggest ingredient substitutions
 * @param {string} originalIngredient - The ingredient to substitute
 * @param {string} reason - Why substitution is needed (allergy, unavailable, etc.)
 * @returns {Array} List of substitution suggestions
 */
async function suggestSubstitutes(originalIngredient, reason = '') {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are a culinary expert. Suggest substitutes for "${originalIngredient}".
Reason: ${reason || 'general substitution'}

Return ONLY a valid JSON array:
[
  {
    "substitute": "substitute ingredient name",
    "ratio": "conversion ratio (e.g., 1:1, 2:1)",
    "notes": "usage notes and taste differences",
    "suitability": "best for/not recommended for"
  }
]
Provide 3-5 practical substitutes.
    `.trim();

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }
    
    const substitutes = JSON.parse(jsonMatch[0]);
    return substitutes;
  } catch (error) {
    console.error('Error suggesting substitutes:', error);
    throw new Error(`Failed to suggest substitutes: ${error.message}`);
  }
}

/**
 * Calculate detailed nutritional breakdown for a recipe
 * @param {Object} recipe - Recipe object with ingredients
 * @returns {Object} Detailed nutritional information
 */
async function calculateRecipeNutrition(recipe) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const ingredientsList = recipe.ingredients.join('\n');
    
    const prompt = `
Calculate the nutritional information for this recipe:

Recipe: ${recipe.name}
Servings: ${recipe.servings || 1}
Ingredients:
${ingredientsList}

Return ONLY a valid JSON object:
{
  "totalCalories": total calories,
  "perServing": {
    "calories": calories per serving,
    "protein": grams,
    "carbs": grams,
    "fat": grams,
    "fiber": grams,
    "sugar": grams,
    "sodium": mg
  },
  "breakdown": [
    {
      "ingredient": "name",
      "calories": number,
      "protein": grams,
      "carbs": grams,
      "fat": grams
    }
  ],
  "healthScore": rating 1-10,
  "dietaryInfo": ["vegetarian", "gluten-free", etc]
}
    `.trim();

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }
    
    const nutrition = JSON.parse(jsonMatch[0]);
    return nutrition;
  } catch (error) {
    console.error('Error calculating nutrition:', error);
    throw new Error(`Failed to calculate nutrition: ${error.message}`);
  }
}

module.exports = {
  analyzeProductImage,
  analyzeMealImage,
  checkHalalAndSafety,
  suggestRecipes,
  suggestSubstitutes,
  calculateRecipeNutrition,
};
