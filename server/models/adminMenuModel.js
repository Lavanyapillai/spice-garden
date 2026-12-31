// =====================================================
// server/models/adminMenuModel.js — menu SQL for the admin
// Shows all dishes (visible + hidden) that are NOT deleted.
// Soft delete: "Delete" fills in deleted_at; the row stays in the table.
// =====================================================
const db = require('../db');

const ADMIN_DISHES_SQL = `
    SELECT m.id, m.name, m.description, m.price, m.is_veg, m.image, m.is_available,
           m.category_id, c.name AS category_name, m.created_at, m.updated_at
    FROM menu_items m
    JOIN categories c ON c.id = m.category_id
    WHERE m.deleted_at IS NULL`;

// Every dish that is not deleted (visible + hidden)
async function findAll() {
    const [rows] = await db.query(`${ADMIN_DISHES_SQL} ORDER BY c.sort_order, m.id`);
    return rows;
}

// One dish by id (null if not found or deleted)
async function findById(id) {
    const [rows] = await db.query(`${ADMIN_DISHES_SQL} AND m.id = ?`, [id]);
    return rows[0] || null;
}

// Does this category exist (and is not deleted)?
async function categoryExists(categoryId) {
    const [rows] = await db.query(
        'SELECT id FROM categories WHERE id = ? AND deleted_at IS NULL', [categoryId]);
    return rows.length > 0;
}

// Add a new dish, returns its new id
async function create(dish) {
    const [result] = await db.query(
        `INSERT INTO menu_items (category_id, name, description, price, is_veg, image, is_available)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [dish.category_id, dish.name, dish.description, dish.price, dish.is_veg, dish.image]);
    return result.insertId;
}

// Edit a dish (updated_at changes by itself)
async function update(id, dish) {
    const [result] = await db.query(
        `UPDATE menu_items
         SET category_id = ?, name = ?, description = ?, price = ?, is_veg = ?, image = ?
         WHERE id = ? AND deleted_at IS NULL`,
        [dish.category_id, dish.name, dish.description, dish.price, dish.is_veg, dish.image, id]);
    return result.affectedRows;
}

// Hide (0) or show (1) a dish
async function setAvailable(id, isAvailable) {
    const [result] = await db.query(
        'UPDATE menu_items SET is_available = ? WHERE id = ? AND deleted_at IS NULL',
        [isAvailable ? 1 : 0, id]);
    return result.affectedRows;
}

// SOFT delete: the dish disappears everywhere, but the row stays with the delete time
async function remove(id) {
    const [result] = await db.query(
        'UPDATE menu_items SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
    return result.affectedRows;
}

module.exports = { findAll, findById, categoryExists, create, update, setAvailable, remove };
