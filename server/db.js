// =====================================================
// server/db.js — connection to the MySQL database
// Works on the laptop (local MySQL) AND online (TiDB Cloud)
// =====================================================
const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host:     process.env.DB_HOST,
    port:     Number(process.env.DB_PORT || 3306),   // laptop: 3306, TiDB Cloud: 4000
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,         // dates come back as "2026-12-11"
    // Online databases need an encrypted (SSL) connection; the laptop does not
    ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
});

// Use India time for NOW() and order times (online servers run on UTC)
db.on('connection', (conn) => conn.query("SET time_zone = '+05:30'"));

module.exports = db;
