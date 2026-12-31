// =====================================================
// server/scripts/addBillColumns.js — adds GST + delivery columns to orders (run once per database)
// Safe to run again: it only adds columns that are missing.
// =====================================================
require('dotenv').config();
const mysql = require('mysql2/promise');

const COLUMNS = [
    ['subtotal',     'DECIMAL(10,2) NULL AFTER total'],          // food only
    ['gst_amount',   'DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER subtotal'],
    ['delivery_fee', 'DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER gst_amount']
];

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
    });

    const [existing] = await conn.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders'`);
    const have = new Set(existing.map(c => c.COLUMN_NAME));        // SET: column names already there

    for (const [name, type] of COLUMNS) {
        if (have.has(name)) { console.log(`• ${name} already there`); continue; }
        await conn.query(`ALTER TABLE orders ADD COLUMN ${name} ${type}`);
        console.log(`✅ added ${name}`);
    }

    // Old orders had no GST: their food total = their total
    const [r] = await conn.query('UPDATE orders SET subtotal = total WHERE subtotal IS NULL');
    console.log(`✅ filled subtotal for ${r.affectedRows} old orders`);
    await conn.end();
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
