// =====================================================
// server/controllers/myBookingsController.js
// Customer sees ALL their bookings using only their phone number
// =====================================================
const Customer = require('../models/customerModel');
const { makeCode, todayInIndia } = require('../utils/helpers');

// GET /api/bookings/my?phone=9876543210
async function getMyBookings(req, res) {
    const phone = String(req.query.phone ?? '').replace(/\s+/g, '');
    if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({ success: false, message: 'Enter the 10-digit phone number you used for booking' });
    }

    try {
        const rows = await Customer.findBookingsByPhone(phone);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'No bookings found for this phone number' });
        }

        const today = todayInIndia();
        // ARRAY of booking OBJECTS, with a flag for upcoming or past
        const bookings = rows.map(b => ({
            code: makeCode(b.id),
            name: b.full_name,
            date: b.booking_date,
            time: b.booking_time,
            guests: b.guests,
            status: b.status,
            upcoming: b.booking_date >= today
        }));

        res.json({ success: true, count: bookings.length, bookings });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load your bookings' });
    }
}

module.exports = { getMyBookings };
