// =====================================================
// server/models/adminMenuModel.js — menu SQL for the admin
// (shows ALL dishes, including hidden ones)
// =====================================================
const db = require('../db');

const ADMIN_DISHES_SQL = `
    SELECT m.id, m.name, m.description, m.price, m.image, m.is_available,
           m.category_id, c.name AS category_name
    FROM menu_items m
    JOIN categories c ON c.id = m.category_id`;

// Every dish (visible + hidden)
async function findAll() {
    const [rows] = await db.query(`${ADMIN_DISHES_SQL} ORDER BY c.sort_order, m.id`);
    return rows;
}

// One dish by id (null if not found)
async function findById(id) {
    const [rows] = await db.query(`${ADMIN_DISHES_SQL} WHERE m.id = ?`, [id]);
    return rows[0] || null;
}

// Does this category exist? (true / false)
async function categoryExists(categoryId) {
    const [rows] = await db.query('SELECT id FROM categories WHERE id = ?', [categoryId]);
    return rows.length > 0;
}

// Add a new dish, returns its new id
async function create(dish) {
    const [result] = await db.query(
        `INSERT INTO menu_items (category_id, name, description, price, image, is_available)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [dish.category_id, dish.name, dish.description, dish.price, dish.image]);
    return result.insertId;
}

// Edit a dish, returns how many rows changed (0 = not found)
async function update(id, dish) {
    const [result] = await db.query(
        `UPDATE menu_items
         SET category_id = ?, name = ?, description = ?, price = ?, image = ?
         WHERE id = ?`,
        [dish.category_id, dish.name, dish.description, dish.price, dish.image, id]);
    return result.affectedRows;
}

// Hide (0) or show (1) a dish
async function setAvailable(id, isAvailable) {
    const [result] = await db.query(
        'UPDATE menu_items SET is_available = ? WHERE id = ?', [isAvailable ? 1 : 0, id]);
    return result.affectedRows;
}

// Delete a dish forever
async function remove(id) {
    const [result] = await db.query('DELETE FROM menu_items WHERE id = ?', [id]);
    return result.affectedRows;
}

module.exports = { findAll, findById, categoryExists, create, update, setAvailable, remove };
