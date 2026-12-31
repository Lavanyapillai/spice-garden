// =====================================================
// server/controllers/hoursController.js — opening hours
// =====================================================
const Hours = require('../models/hoursModel');
const { getOpenStatus } = require('../utils/openStatus');

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;          // "09:00" … "23:59"

// GET /api/hours → everyone (the customer site shows "Open now" / "Closed")
async function getHours(req, res) {
    try {
        const hours = await Hours.findAll();
        res.json({ success: true, hours, openStatus: getOpenStatus(hours) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load opening hours' });
    }
}

// PUT /api/admin/hours → admin saves all 7 days
// body: { hours: [{ day_of_week, open_time, close_time, is_closed }, ...] }
async function saveHours(req, res) {
    const list = req.body.hours;
    if (!Array.isArray(list) || list.length !== 7) {
        return res.status(400).json({ success: false, message: 'Send all 7 days' });
    }
    for (const d of list) {
        const day = Number(d.day_of_week);
        if (!(day >= 0 && day <= 6)) return res.status(400).json({ success: false, message: 'Wrong day' });
        if (!d.is_closed && (!TIME.test(d.open_time) || !TIME.test(d.close_time))) {
            return res.status(400).json({ success: false, message: 'Times must look like 11:00' });
        }
        if (!d.is_closed && d.open_time === d.close_time) {
            return res.status(400).json({ success: false, message: 'Opening and closing time cannot be the same' });
        }
    }
    try {
        for (const d of list) {
            await Hours.updateDay(Number(d.day_of_week), d.open_time || '11:00', d.close_time || '23:00', d.is_closed);
        }
        const hours = await Hours.findAll();
        res.json({ success: true, message: 'Opening hours saved', hours, openStatus: getOpenStatus(hours) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not save opening hours' });
    }
}

module.exports = { getHours, saveHours };
