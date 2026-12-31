// =====================================================
// server/scripts/createOpeningHours.js — makes the opening_hours table (run once per database)
// Safe to run again: it never overwrites hours you already saved.
// =====================================================
require('dotenv').config();
const mysql = require('mysql2/promise');

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
    });

    await conn.query(`
        CREATE TABLE IF NOT EXISTS opening_hours (
            day_of_week TINYINT PRIMARY KEY,          -- 0 = Sunday ... 6 = Saturday
            open_time   TIME NOT NULL DEFAULT '11:00:00',
            close_time  TIME NOT NULL DEFAULT '23:00:00',
            is_closed   TINYINT(1) NOT NULL DEFAULT 0, -- 1 = closed the whole day
            created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            deleted_at  DATETIME NULL
        )`);

    // One row per day: 11 AM to 11 PM. INSERT IGNORE skips days that already exist.
    for (let day = 0; day <= 6; day++) {
        await conn.query('INSERT IGNORE INTO opening_hours (day_of_week) VALUES (?)', [day]);
    }

    const [rows] = await conn.query('SELECT day_of_week, open_time, close_time, is_closed FROM opening_hours ORDER BY day_of_week');
    console.table(rows);
    console.log('✅ opening_hours table is ready');
    await conn.end();
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
