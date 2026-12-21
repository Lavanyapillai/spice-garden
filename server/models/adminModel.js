// =====================================================
// server/models/adminModel.js — SQL for admin accounts
// =====================================================
const db = require('../db');

async function findByUsername(username) {
    const [rows] = await db.query(
        'SELECT id, username, password_hash FROM admins WHERE username = ?', [username]);
    return rows[0] || null;
}

async function create(username, passwordHash) {
    const [result] = await db.query(
        'INSERT INTO admins (username, password_hash) VALUES (?, ?)', [username, passwordHash]);
    return result.insertId;
}

module.exports = { findByUsername, create };