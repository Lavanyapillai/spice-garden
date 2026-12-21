// =====================================================
// server/controllers/slotController.js — time slots + "fully booked" check
// =====================================================
const Slots = require('../models/slotModel');
const { MAX_GUESTS_PER_SLOT, SLOTS, isValidSlot, slotLabel, nowTimeInIndia } = require('../utils/slots');
const { todayInIndia, isRealDate } = require('../utils/helpers');

// GET /api/bookings/slots?date=2026-12-25 → every slot with seats left
async function getSlots(req, res) {
    const date = String(req.query.date ?? '').trim();
    if (!isRealDate(date)) {
        return res.status(400).json({ success: false, message: 'Send a date like ?date=2026-12-25' });
    }
    if (date < todayInIndia()) {
        return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
    }

    try {
        const booked = await Slots.guestsPerSlot(date);
        const isToday = date === todayInIndia();
        const now = nowTimeInIndia();

        // ARRAY of slot OBJECTS
        const slots = SLOTS.map(time => {
            const taken = booked.get(time) || 0;
            const left = Math.max(MAX_GUESTS_PER_SLOT - taken, 0);
            return {
                time,
                label: slotLabel(time),
                left,
                full: left === 0,
                past: isToday && time <= now
            };
        });

        res.json({ success: true, date, max_per_slot: MAX_GUESTS_PER_SLOT, slots });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load time slots' });
    }
}

// Used by createBooking: returns an error message, or null if the slot is OK
async function checkSlot(date, time, guests) {
    if (!isValidSlot(time)) {
        return 'Please choose one of our time slots (12:00–15:00 or 19:00–22:30)';
    }
    if (date === todayInIndia() && time <= nowTimeInIndia()) {
        return 'This time has already passed today. Please choose a later slot.';
    }
    const booked = await Slots.guestsPerSlot(date);
    const left = MAX_GUESTS_PER_SLOT - (booked.get(time) || 0);
    if (left <= 0) return `Sorry, ${slotLabel(time)} is fully booked. Please choose another time.`;
    if (guests > left) return `Sorry, only ${left} seats are left at ${slotLabel(time)}.`;
    return null;
}

module.exports = { getSlots, checkSlot };
