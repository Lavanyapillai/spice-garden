// =====================================================
// server/models/customerModel.js — find a customer's data by phone number
// =====================================================
const db = require('../db');

// All bookings made with this phone number (newest first, at most 20)
async function findBookingsByPhone(phone) {
    const [rows] = await db.query(
        `SELECT id, full_name, booking_date, TIME_FORMAT(booking_time, '%H:%i') AS booking_time,
                guests, status
         FROM reservations
         WHERE phone = ? AND deleted_at IS NULL
         ORDER BY booking_date DESC, booking_time DESC
         LIMIT 20`, [phone]);
    return rows;
}

// The status of ONE order — only if the phone number matches (null if not)
async function findOrderStatus(orderId, phone) {
    const [rows] = await db.query(
        'SELECT id, status, updated_at FROM orders WHERE id = ? AND phone = ?', [orderId, phone]);
    return rows[0] || null;
}

module.exports = { findBookingsByPhone, findOrderStatus };
