// =====================================================
// server/routes/admin.js — admin API addresses
// =====================================================
const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
    login, me, getOverview, updateBookingStatus, deleteBooking
} = require('../controllers/adminController');
const {
    listDishes, addDish, editDish, setVisibility, deleteDish
} = require('../controllers/adminMenuController');
const { listOrders, updateOrderStatus } = require('../controllers/adminOrderController');
const { listDeleted, restoreDish, restoreBooking } = require('../controllers/adminTrashController');
const { getStats } = require("../controllers/adminStatsController");
const { saveHours } = require("../controllers/hoursController");

const router = express.Router();

router.post('/login', login);                              // open to everyone

router.use(requireAdmin);                                  // everything BELOW needs a token
router.get('/me', me);                                     // who is logged in
router.get('/overview', getOverview);                      // ALL the data
router.patch('/bookings/:id/status', updateBookingStatus); // confirm / cancel / restore
router.delete('/bookings/:id', deleteBooking);             // soft delete

// ---------- Menu management ----------
router.get('/menu', listDishes);                           // all dishes (visible + hidden)
router.post('/menu', addDish);                             // add a dish
router.put('/menu/:id', editDish);                         // edit a dish
router.patch('/menu/:id/visibility', setVisibility);       // hide / show
router.delete('/menu/:id', deleteDish);                    // soft delete a dish

// ---------- Food orders ----------
router.get('/orders', listOrders);                         // all orders + counts
router.patch('/orders/:id/status', updateOrderStatus);     // move to the next step / cancel

// ---------- Deleted items (soft delete) ----------
router.get('/trash', listDeleted);                                 // deleted dishes + bookings
router.patch('/trash/dishes/:id/restore', restoreDish);            // bring a dish back
router.patch('/trash/bookings/:id/restore', restoreBooking);       // bring a booking back

// ---------- Sales dashboard ----------
router.get("/stats", getStats);   // sales numbers + charts

// ---------- Opening hours ----------
router.put("/hours", saveHours);   // save all 7 days

module.exports = router;
