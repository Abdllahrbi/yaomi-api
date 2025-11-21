// src/api/inventory/inventory.controller.js
const {
  getInventoryByUserId,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getExpiringItems,
} = require('../../data/inventoryData');

// @desc    Get all inventory items for current user
// @route   GET /api/inventory
// @access  Private
const getInventory = async (req, res) => {
  try {
    // Get userId from authenticated user or fallback to query param
    const userId = req.user?.id || req.query.userId || 'dummy-user-123';
    
    const inventory = await getInventoryByUserId(userId);
    res.status(200).json({ inventory });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

// @desc    Get items expiring soon
// @route   GET /api/inventory/expiring
// @access  Private
const getExpiring = async (req, res) => {
  try {
    const userId = req.query.userId || 'dummy-user-123';
    const daysAhead = parseInt(req.query.days) || 7;
    
    const expiringItems = await getExpiringItems(userId, daysAhead);
    res.status(200).json({ items: expiringItems });
  } catch (error) {
    console.error('Error fetching expiring items:', error);
    res.status(500).json({ error: 'Failed to fetch expiring items' });
  }
};

// @desc    Add a new item to inventory
// @route   POST /api/inventory
// @access  Private
const addItem = async (req, res) => {
  try {
    const { name, quantity, unit, calories, protein, carbs, fat, expiry_date, image_url } = req.body;
    // TODO: Get userId from authenticated user
    const userId = req.body.userId || 'dummy-user-123';
    
    const itemData = {
      user_id: userId,
      name,
      quantity: parseFloat(quantity),
      unit,
      calories: calories ? parseInt(calories) : null,
      protein: protein ? parseFloat(protein) : null,
      carbs: carbs ? parseFloat(carbs) : null,
      fat: fat ? parseFloat(fat) : null,
      expiry_date: expiry_date || null,
      image_url: image_url || null,
    };
    
    const newItem = await addInventoryItem(itemData);
    res.status(201).json({ item: newItem });
  } catch (error) {
    console.error('Error adding item:', error);
    res.status(500).json({ error: 'Failed to add item' });
  }
};

// @desc    Update an inventory item
// @route   PUT /api/inventory/:id
// @access  Private
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};
    
    // Only include fields that were provided
    if (req.body.quantity !== undefined) updates.quantity = parseFloat(req.body.quantity);
    if (req.body.name) updates.name = req.body.name;
    if (req.body.unit) updates.unit = req.body.unit;
    if (req.body.calories !== undefined) updates.calories = parseInt(req.body.calories);
    if (req.body.expiry_date !== undefined) updates.expiry_date = req.body.expiry_date;
    
    const updatedItem = await updateInventoryItem(id, updates);
    res.status(200).json({ item: updatedItem });
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
};

// @desc    Delete an inventory item
// @route   DELETE /api/inventory/:id
// @access  Private
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteInventoryItem(id);
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
};

module.exports = {
  getInventory,
  getExpiring,
  addItem,
  updateItem,
  deleteItem,
};
