// =====================================================
// server/models/bookingModel.js — all SQL for bookings
// =====================================================
const db = require('../db');

// ---------- Customer ----------

// Saves a new booking and returns its id
async function create(b) {
    const [result] = await db.query(
        `INSERT INTO reservations
            (full_name, email, phone, booking_date, booking_time, guests, special_request, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [b.full_name, b.email, b.phone, b.booking_date, b.booking_time, b.guests, b.special_request]
    );
    return result.insertId;
}

// Finds a booking by id AND phone (null if not found)
async function findByIdAndPhone(id, phone) {
    const [rows] = await db.query(
        `SELECT id, full_name, booking_date, booking_time, guests, status
         FROM reservations WHERE id = ? AND phone = ?`,
        [id, phone]
    );
    return rows[0] || null;
}

// ---------- Admin ----------

// Every booking, newest date first
async function findAll() {
    const [rows] = await db.query(
        `SELECT id, full_name, email, phone, booking_date, booking_time, guests,
                special_request, status, created_at
         FROM reservations
         ORDER BY booking_date DESC, booking_time DESC, id DESC`
    );
    return rows;
}

// Numbers for the summary cards
async function getStats() {
    const [rows] = await db.query(
        `SELECT COUNT(*)                      AS total,
                SUM(status = 'pending')       AS pending,
                SUM(status = 'confirmed')     AS confirmed,
                SUM(status = 'cancelled')     AS cancelled,
                SUM(booking_date = CURDATE()) AS today
         FROM reservations`
    );
    const stats = rows[0];
    for (const key in stats) stats[key] = Number(stats[key] || 0);   // NULL -> 0
    return stats;
}

// Changes a booking's status. Returns true if a booking was changed.
async function updateStatus(id, status) {
    const [result] = await db.query(
        'UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
    return result.affectedRows === 1;
}

// Deletes only cancelled or past bookings. Returns true if deleted.
async function remove(id) {
    const [result] = await db.query(
        `DELETE FROM reservations
         WHERE id = ? AND (status = 'cancelled' OR booking_date < CURDATE())`, [id]);
    return result.affectedRows === 1;
}

module.exports = { create, findByIdAndPhone, findAll, getStats, updateStatus, remove };