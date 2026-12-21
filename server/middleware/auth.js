// =====================================================
// server/middleware/auth.js — only lets logged-in admins through
// =====================================================
const jwt = require('jsonwebtoken');

function requireAdmin(req, res, next) {
    // The token comes in a header like:  Authorization: Bearer eyJhbGci...
    const [type, token] = (req.headers.authorization || '').split(' ');

    if (type !== 'Bearer' || !token) {
        return res.status(401).json({ success: false, message: 'Please log in as admin' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);   // checks signature + expiry
        req.admin = { id: payload.id, username: payload.username };
        next();                                                      // allowed: go to the API
    } catch {
        res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
    }
}

module.exports = { requireAdmin };