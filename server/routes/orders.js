// =====================================================
// server/routes/orders.js — customer order API addresses
// =====================================================
const express = require('express');
const { placeOrder, trackOrders } = require('../controllers/orderController');
const { getOrderStatus } = require('../controllers/orderStatusController');

const router = express.Router();

router.post('/', placeOrder);                   // place an order
router.get('/track', trackOrders);              // see all my orders by phone number
router.get('/track/:code', getOrderStatus);     // NEW: live status of ONE order

module.exports = router;
