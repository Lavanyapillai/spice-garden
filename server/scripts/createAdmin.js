// =====================================================
// server/scripts/createAdmin.js
// Run from the server folder:  node scripts/createAdmin.js
// =====================================================
require('dotenv').config({ quiet: true });
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('../db');
const Admin = require('../models/adminModel');

// Asks a question in the terminal (hidden = don't show what is typed)
function ask(question, hidden = false) {
    return new Promise(resolve => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        if (hidden) {
            let shown = false;
            rl._writeToOutput = () => {                      // show only the question
                if (!shown) { rl.output.write(question); shown = true; }
            };
        }
        rl.question(question, answer => {
            rl.close();
            if (hidden) process.stdout.write('\n');
            resolve(answer);
        });
    });
}

async function main() {
    const username = (await ask('Admin username: ')).trim();
    if (!/^[A-Za-z0-9_]{3,50}$/.test(username)) {
        throw new Error('Username must be 3-50 letters, numbers or _');
    }

    const password = await ask('Password (min 8 characters, hidden): ', true);
    if (password.length < 8) {
        throw new Error('Password must be at least 8 characters');
    }

    const hash = await bcrypt.hash(password, 10);
    await Admin.create(username, hash);
    console.log(`Admin '${username}' created successfully.`);
}

main()
    .catch(error => {
        console.error(error.code === 'ER_DUP_ENTRY' ? 'That username already exists.' : `Error: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => db.end());