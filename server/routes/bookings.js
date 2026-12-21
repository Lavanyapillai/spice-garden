// =====================================================
// server/routes/bookings.js — booking API addresses only
// =====================================================
const express = require('express');
const { createBooking, getBookingStatus } = require('../controllers/bookingController');
const { getSlots } = require('../controllers/slotController');

const router = express.Router();

router.post('/', createBooking);            // API 6: make a booking (now checks the slot)
router.get('/status', getBookingStatus);    // API 7: check booking status
router.get('/slots', getSlots);             // NEW: time slots with seats left

module.exports = router;
