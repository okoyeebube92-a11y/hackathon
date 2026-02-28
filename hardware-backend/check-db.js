const { query, connectDB } = require('./db');
require('dotenv').config();

const checkUsers = async () => {
    try {
        await connectDB();
        const res = await query('SELECT email, role, password FROM users');
        console.log('--- Current Users in DB ---');
        console.table(res.rows);
        process.exit(0);
    } catch (err) {
        console.error('Error checking users:', err);
        process.exit(1);
    }
};

checkUsers();
