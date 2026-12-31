// =====================================================
// server/models/trashModel.js — soft-deleted items (the "Deleted" tab)
// =====================================================
const db = require('../db');

// Dishes that were deleted (newest delete first)
async function findDeletedDishes() {
    const [rows] = await db.query(
        `SELECT m.id, m.name, m.price, c.name AS category_name, m.deleted_at
         FROM menu_items m
         JOIN categories c ON c.id = m.category_id
         WHERE m.deleted_at IS NOT NULL
         ORDER BY m.deleted_at DESC`);
    return rows;
}

// Bookings that were deleted (newest delete first)
async function findDeletedBookings() {
    const [rows] = await db.query(
        `SELECT id, full_name, phone, booking_date, TIME_FORMAT(booking_time, '%H:%i') AS booking_time,
                guests, status, deleted_at
         FROM reservations
         WHERE deleted_at IS NOT NULL
         ORDER BY deleted_at DESC`);
    return rows;
}

// Restore = empty the deleted_at column again (returns how many rows changed)
async function restoreDish(id) {
    const [result] = await db.query(
        'UPDATE menu_items SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL', [id]);
    return result.affectedRows;
}

async function restoreBooking(id) {
    const [result] = await db.query(
        'UPDATE reservations SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL', [id]);
    return result.affectedRows;
}

module.exports = { findDeletedDishes, findDeletedBookings, restoreDish, restoreBooking };
