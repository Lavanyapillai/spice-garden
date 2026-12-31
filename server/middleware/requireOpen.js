// =====================================================
// server/middleware/requireOpen.js — stop food orders when the restaurant is closed
// =====================================================
const Hours = require('../models/hoursModel');
const { getOpenStatus } = require('../utils/openStatus');

async function requireOpen(req, res, next) {
    try {
        const status = getOpenStatus(await Hours.findAll());
        if (status.open) return next();
        return res.status(403).json({ success: false, closed: true, message: `Sorry, we are closed. ${status.message.replace('Closed now · opens', 'We open')}.` });
    } catch (error) {
        console.error(error);
        return next();          // if the hours table has a problem, don't block orders
    }
}

module.exports = { requireOpen };
