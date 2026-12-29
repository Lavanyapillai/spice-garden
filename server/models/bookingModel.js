// =====================================================
// server/models/bookingModel.js — all SQL for bookings
// Soft delete: a "deleted" booking keeps its row; deleted_at gets the time.
// Every query below skips rows where deleted_at is filled in.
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

// Finds a booking by id AND phone (null if not found or deleted)
async function findByIdAndPhone(id, phone) {
    const [rows] = await db.query(
        `SELECT id, full_name, booking_date, booking_time, guests, status
         FROM reservations WHERE id = ? AND phone = ? AND deleted_at IS NULL`,
        [id, phone]
    );
    return rows[0] || null;
}

// ---------- Admin ----------

// Every booking that is not deleted, newest date first
async function findAll() {
    const [rows] = await db.query(
        `SELECT id, full_name, email, phone, booking_date, booking_time, guests,
                special_request, status, created_at, updated_at
         FROM reservations
         WHERE deleted_at IS NULL
         ORDER BY booking_date DESC, booking_time DESC, id DESC`
    );
    return rows;
}

// Numbers for the summary cards (deleted bookings are not counted)
async function getStats() {
    const [rows] = await db.query(
        `SELECT COUNT(*)                      AS total,
                SUM(status = 'pending')       AS pending,
                SUM(status = 'confirmed')     AS confirmed,
                SUM(status = 'cancelled')     AS cancelled,
                SUM(booking_date = CURDATE()) AS today
         FROM reservations
         WHERE deleted_at IS NULL`
    );
    const stats = rows[0];
    for (const key in stats) stats[key] = Number(stats[key] || 0);   // NULL -> 0
    return stats;
}

// Changes a booking's status. Returns true if a booking was changed.
async function updateStatus(id, status) {
    const [result] = await db.query(
        'UPDATE reservations SET status = ? WHERE id = ? AND deleted_at IS NULL', [status, id]);
    return result.affectedRows === 1;
}

// SOFT delete: only cancelled or past bookings. The row stays; deleted_at gets the time.
async function remove(id) {
    const [result] = await db.query(
        `UPDATE reservations SET deleted_at = NOW()
         WHERE id = ? AND deleted_at IS NULL
           AND (status = 'cancelled' OR booking_date < CURDATE())`, [id]);
    return result.affectedRows === 1;
}

module.exports = { create, findByIdAndPhone, findAll, getStats, updateStatus, remove };
