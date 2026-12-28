// =====================================================
// server/controllers/adminOrderController.js — admin: see and move orders
// =====================================================
const Order = require('../models/orderModel');
const { canMoveTo, makeOrderCode } = require('../utils/orderStatus');

// GET /api/admin/orders → latest orders + how many in each status
async function listOrders(req, res) {
    const orders = await Order.findAll();
    const counts = {};                                   // OBJECT: status → how many
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
    res.json({ success: true, counts, orders: orders.map(o => ({ ...o, code: makeOrderCode(o.id) })) });
}

// PATCH /api/admin/orders/:id/status  body: { "status": "accepted" }
async function updateOrderStatus(req, res) {
    const id = Number(req.params.id);
    const next = String(req.body?.status ?? '');
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ success: false, message: 'Invalid order id' });

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!canMoveTo(order.status, next)) {
        return res.status(400).json({ success: false, message: `Cannot change this order from "${order.status}" to "${next}"` });
    }

    await Order.updateStatus(id, next);
    res.json({ success: true, message: `${makeOrderCode(id)} is now ${next.replace(/_/g, ' ')}` });
}

module.exports = { listOrders, updateOrderStatus };
