// =====================================================
// server/controllers/orderStatusController.js
// Live status of ONE order (used by the customer's "refresh this order" and auto-sync)
// =====================================================
const Customer = require('../models/customerModel');
const { makeOrderCode } = require('../utils/orderStatus');

// GET /api/orders/track/OD-0002?phone=9876543210
async function getOrderStatus(req, res) {
    const match = String(req.params.code ?? '').toUpperCase().match(/^OD-(\d{1,10})$/);
    const phone = String(req.query.phone ?? '').replace(/\s+/g, '');
    if (!match || !/^\d{10}$/.test(phone)) {
        return res.status(400).json({ success: false, message: 'Send the order code (like OD-0002) and the 10-digit phone number' });
    }

    try {
        const order = await Customer.findOrderStatus(Number(match[1]), phone);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found for this phone number' });
        res.json({
            success: true,
            order: { code: makeOrderCode(order.id), status: order.status, updated_at: order.updated_at }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not check the order' });
    }
}

module.exports = { getOrderStatus };
