// =====================================================
// server/models/slotModel.js — how full each time slot is
// =====================================================
const db = require('../db');

// For one date: a MAP of "HH:MM" → guests already booked (cancelled bookings don't count)
async function guestsPerSlot(date) {
    const [rows] = await db.query(
        `SELECT TIME_FORMAT(booking_time, '%H:%i') AS time, SUM(guests) AS booked
         FROM reservations
         WHERE booking_date = ? AND status <> 'cancelled' AND deleted_at IS NULL
         GROUP BY time`, [date]);
    return new Map(rows.map(r => [r.time, Number(r.booked)]));
}

module.exports = { guestsPerSlot };
