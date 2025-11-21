// src/data/inventoryData.js
const supabase = require('../config/supabaseClient');

/**
 * Get all inventory items for a specific user
 */
const getInventoryByUserId = async (userId) => {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Add a new item to inventory
 */
const addInventoryItem = async (itemData) => {
  const { data, error } = await supabase
    .from('inventory_items')
    .insert([itemData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update an existing inventory item
 */
const updateInventoryItem = async (itemId, updates) => {
  const { data, error } = await supabase
    .from('inventory_items')
    .update(updates)
    .eq('id', itemId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Delete an inventory item
 */
const deleteInventoryItem = async (itemId) => {
  const { error } = await supabase
    .from('inventory_items')
    .delete()
    .eq('id', itemId);

  if (error) throw error;
  return { success: true };
};

/**
 * Get items expiring soon (within specified days)
 */
const getExpiringItems = async (userId, daysAhead = 7) => {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);

  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .eq('user_id', userId)
    .lte('expiry_date', futureDate.toISOString())
    .order('expiry_date', { ascending: true });

  if (error) throw error;
  return data;
};

module.exports = {
  getInventoryByUserId,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getExpiringItems,
};
