// =====================================================
// server/routes/admin.js — admin API addresses
// =====================================================
const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
    login, me, getOverview, updateBookingStatus, deleteBooking
} = require('../controllers/adminController');

const router = express.Router();

router.post('/login', login);                              // open to everyone

router.use(requireAdmin);                                  // everything BELOW needs a token
router.get('/me', me);                                     // who is logged in
router.get('/overview', getOverview);                      // ALL the data
router.patch('/bookings/:id/status', updateBookingStatus); // confirm / cancel / restore
router.delete('/bookings/:id', deleteBooking);             // delete

module.exports = router;