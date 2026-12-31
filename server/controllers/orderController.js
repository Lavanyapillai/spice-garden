// =====================================================
// server/controllers/orderController.js — customer: place and track orders
// =====================================================
const Order = require('../models/orderModel');
const { makeOrderCode } = require('../utils/orderStatus');
const { makeBill } = require('../utils/bill');

// Check the order form; also joins repeated dishes (uses a MAP: dish id → quantity)
function validateOrder(body) {
    const errors = {};
    const order = {
        customer_name: String(body.customer_name ?? '').trim(),
        phone:         String(body.phone ?? '').replace(/\s+/g, ''),
        address:       String(body.address ?? '').trim(),
        note:          String(body.note ?? '').trim()
    };
    if (order.customer_name.length < 2 || order.customer_name.length > 100) errors.customer_name = 'Name must be 2 to 100 characters';
    if (!/^\d{10}$/.test(order.phone)) errors.phone = 'Phone number must be exactly 10 digits';
    if (order.address.length < 5 || order.address.length > 255) errors.address = 'Please enter your full address';
    if (order.note.length > 300) errors.note = 'Note can be at most 300 characters';

    const quantities = new Map();
    const items = Array.isArray(body.items) ? body.items : [];
    for (const item of items) {
        const id = Number(item?.id), qty = Number(item?.quantity);
        if (!Number.isInteger(id) || id < 1 || !Number.isInteger(qty) || qty < 1 || qty > 20) {
            errors.items = 'Each dish needs a quantity from 1 to 20';
            break;
        }
        quantities.set(id, (quantities.get(id) || 0) + qty);
    }
    if (quantities.size === 0) errors.items = errors.items || 'Your cart is empty';
    if (quantities.size > 30) errors.items = 'Too many different dishes in one order';

    return { errors, order, quantities };
}

// POST /api/orders — place an order
async function placeOrder(req, res) {
    const { errors, order, quantities } = validateOrder(req.body || {});
    if (Object.keys(errors).length) {
        return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    try {
        // Prices come from the DATABASE, never from the browser
        const dishes = await Order.findDishes([...quantities.keys()]);
        const usable = dishes.filter(d => d.is_available);
        if (usable.length !== quantities.size) {
            return res.status(400).json({ success: false, message: 'Some dishes in your cart are no longer available. Please refresh the menu.' });
        }

        const items = usable.map(d => ({ id: d.id, name: d.name, price: Number(d.price), quantity: quantities.get(d.id) }));
        const bill = makeBill(items.reduce((sum, i) => sum + i.price * i.quantity, 0));   // GST + delivery
        order.subtotal = bill.subtotal;
        order.gst_amount = bill.gst;
        order.delivery_fee = bill.delivery_fee;
        order.total = bill.total;

        const id = await Order.create(order, items);
        res.status(201).json({
            success: true,
            message: 'Your order has been placed!',
            data: { id, code: makeOrderCode(id), total: order.total, status: 'placed', bill, items, created_at: new Date() }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not place your order. Please try again.' });
    }
}

// GET /api/orders/track?phone=9876543210 — customer's orders
async function trackOrders(req, res) {
    const phone = String(req.query.phone ?? '').replace(/\s+/g, '');
    if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({ success: false, message: 'Enter the 10-digit phone number you used for the order' });
    }
    try {
        const orders = await Order.findByPhone(phone);
        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'No orders found for this phone number' });
        }
        res.json({
            success: true,
            orders: orders.map(o => ({
                code: makeOrderCode(o.id), status: o.status, total: o.total,
                subtotal: o.subtotal, gst_amount: o.gst_amount, delivery_fee: o.delivery_fee,
                items: o.items, created_at: o.created_at
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load your orders' });
    }
}

module.exports = { placeOrder, trackOrders };
