// =====================================================
// server/routes/orders.js — customer order API addresses
// =====================================================
const express = require('express');
const { placeOrder, trackOrders } = require('../controllers/orderController');

const router = express.Router();

router.post('/', placeOrder);           // place an order
router.get('/track', trackOrders);      // see my orders by phone number

module.exports = router;
