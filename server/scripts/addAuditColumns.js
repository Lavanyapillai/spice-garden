// =====================================================
// server/scripts/addAuditColumns.js
// Adds created_at, updated_at and deleted_at to EVERY table (only the ones missing).
// Safe to run many times. Works on the laptop MySQL AND on TiDB Cloud.
// =====================================================
require('dotenv').config({ quiet: true });   // values typed in the terminal win over .env
const mysql = require('mysql2/promise');

const TABLES = ['admins', 'categories', 'menu_items', 'order_items', 'orders', 'reservations'];

// ARRAY of [column name, column definition]
const AUDIT_COLUMNS = [
    ['created_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP'],                              // when the row was added
    ['updated_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'],  // changes by itself on every edit
    ['deleted_at', 'TIMESTAMP NULL DEFAULT NULL']                                                // NULL = not deleted (soft delete)
];

async function main() {
    const dbName = process.env.DB_NAME || 'spice_garden';
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: dbName,
        ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
    });
    console.log(`Connected to ${process.env.DB_HOST} / ${dbName}\n`);

    for (const table of TABLES) {
        // Which columns does this table already have? (a SET for quick lookup)
        const [rows] = await conn.query(
            'SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?',
            [dbName, table]);
        const existing = new Set(rows.map(r => r.name));

        for (const [column, definition] of AUDIT_COLUMNS) {
            if (existing.has(column)) {
                console.log(`  ${table}.${column} — already there`);
            } else {
                await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
                console.log(`✔ ${table}.${column} — added`);
            }
        }
    }

    console.log('\nDone. Every table now has created_at, updated_at and deleted_at.');
    await conn.end();
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
