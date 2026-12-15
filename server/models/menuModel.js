// =====================================================
// server/models/menuModel.js — all SQL for the menu
// =====================================================
const db = require('../db');

// Every dish together with its category (JOIN = combine 2 tables)
const DISHES_SQL = `
    SELECT m.id, m.name, m.description, m.price, m.image,
           c.slug AS category, c.name AS category_name
    FROM menu_items m
    JOIN categories c ON c.id = m.category_id
    WHERE m.is_available = 1`;

// All dishes, or only one category (e.g. "dessert")
async function findAll(categorySlug) {
    if (categorySlug) {
        const [rows] = await db.query(
            `${DISHES_SQL} AND c.slug = ? ORDER BY c.sort_order, m.id`, [categorySlug]);
        return rows;
    }
    const [rows] = await db.query(`${DISHES_SQL} ORDER BY c.sort_order, m.id`);
    return rows;
}

// One dish by id (null if not found)
async function findById(id) {
    const [rows] = await db.query(`${DISHES_SQL} AND m.id = ?`, [id]);
    return rows[0] || null;
}

// All categories with how many dishes each has
async function findCategories() {
    const [rows] = await db.query(`
        SELECT c.id, c.name, c.slug, COUNT(m.id) AS items
        FROM categories c
        LEFT JOIN menu_items m ON m.category_id = c.id AND m.is_available = 1
        GROUP BY c.id
        ORDER BY c.sort_order`);
    return rows;
}

module.exports = { findAll, findById, findCategories };