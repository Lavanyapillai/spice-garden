// =====================================================
// server/routes/bookings.js — booking API addresses only
// =====================================================
const express = require('express');
const { createBooking, getBookingStatus } = require('../controllers/bookingController');
const { getSlots } = require('../controllers/slotController');
const { getMyBookings } = require('../controllers/myBookingsController');

const router = express.Router();

router.post('/', createBooking);            // API 6: make a booking (checks the slot)
router.get('/status', getBookingStatus);    // API 7: check one booking (code + phone)
router.get('/slots', getSlots);             // time slots with seats left
router.get('/my', getMyBookings);           // NEW: all bookings for a phone number

module.exports = router;
