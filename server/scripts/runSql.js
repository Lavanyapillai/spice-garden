// =====================================================
// server/scripts/runSql.js — run .sql files on a database (laptop MySQL or TiDB Cloud)
// Usage: node scripts/runSql.js ../database/schema.sql ../database/seed.sql ...
// =====================================================
require('dotenv').config({ quiet: true });   // values typed in the terminal win over .env
const fs = require('fs');
const mysql = require('mysql2/promise');

async function main() {
    const files = process.argv.slice(2);
    if (files.length === 0) return console.log('Give at least one .sql file');

    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true,           // one file has many SQL statements
        ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
    });
    console.log(`Connected to ${process.env.DB_HOST}`);

    const dbName = process.env.DB_NAME || 'spice_garden';
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await conn.query(`USE \`${dbName}\``);

    for (const file of files) {
        await conn.query(fs.readFileSync(file, 'utf8'));
        console.log(`✔ ran ${file}`);
    }

    const [tables] = await conn.query('SHOW TABLES');
    const [[{ dishes }]] = await conn.query('SELECT COUNT(*) AS dishes FROM menu_items');
    console.log(`Tables (${tables.length}):`, tables.map(t => Object.values(t)[0]).join(', '));
    console.log(`Dishes: ${dishes}`);
    await conn.end();
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
