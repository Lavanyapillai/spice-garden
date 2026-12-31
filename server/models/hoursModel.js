// =====================================================
// server/models/hoursModel.js — opening hours (one row per day of the week)
// =====================================================
const db = require('../db');

// All 7 days, Sunday (0) to Saturday (6). Times come back as "HH:MM".
async function findAll() {
    const [rows] = await db.query(
        `SELECT day_of_week, TIME_FORMAT(open_time, '%H:%i') AS open_time,
                TIME_FORMAT(close_time, '%H:%i') AS close_time, is_closed
         FROM opening_hours
         WHERE deleted_at IS NULL
         ORDER BY day_of_week`);
    return rows.map(r => ({ ...r, is_closed: Number(r.is_closed) }));
}

// Save one day
async function updateDay(day, openTime, closeTime, isClosed) {
    await db.query(
        'UPDATE opening_hours SET open_time = ?, close_time = ?, is_closed = ? WHERE day_of_week = ?',
        [openTime, closeTime, isClosed ? 1 : 0, day]);
}

module.exports = { findAll, updateDay };
