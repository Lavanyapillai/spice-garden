// =====================================================
// server/models/orderModel.js — all SQL for food orders
// =====================================================
const db = require('../db');

// The dishes a customer wants to order (to get REAL prices from the database)
async function findDishes(ids) {
    const [rows] = await db.query(
        'SELECT id, name, price, is_available FROM menu_items WHERE id IN (?) AND deleted_at IS NULL', [ids]);
    return rows;
}

// Save the order AND its dishes together (transaction = all or nothing)
async function create(order, items) {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [result] = await conn.query(
            `INSERT INTO orders (customer_name, phone, address, note, subtotal, gst_amount, delivery_fee, total)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [order.customer_name, order.phone, order.address, order.note,
             order.subtotal, order.gst_amount, order.delivery_fee, order.total]);
        const orderId = result.insertId;

        await conn.query(
            'INSERT INTO order_items (order_id, menu_item_id, dish_name, price, quantity) VALUES ?',
            [items.map(i => [orderId, i.id, i.name, i.price, i.quantity])]);

        await conn.commit();
        return orderId;
    } catch (error) {
        await conn.rollback();           // something failed → save nothing
        throw error;
    } finally {
        conn.release();
    }
}

// Add each order's dishes to it (uses a MAP: order id → list of dishes)
async function attachItems(orders) {
    if (orders.length === 0) return orders;
    const [items] = await db.query(
        `SELECT order_id, dish_name, price, quantity FROM order_items
         WHERE order_id IN (?) ORDER BY id`, [orders.map(o => o.id)]);

    const byOrder = new Map();
    for (const item of items) {
        if (!byOrder.has(item.order_id)) byOrder.set(item.order_id, []);
        byOrder.get(item.order_id).push({
            name: item.dish_name, price: Number(item.price), quantity: item.quantity
        });
    }
    return orders.map(o => ({
        ...o,
        total: Number(o.total),
        subtotal: Number(o.subtotal ?? o.total),          // old orders: no GST saved
        gst_amount: Number(o.gst_amount || 0),
        delivery_fee: Number(o.delivery_fee || 0),
        items: byOrder.get(o.id) || []
    }));
}

const ORDER_COLUMNS = 'id, customer_name, phone, address, note, subtotal, gst_amount, delivery_fee, total, status, created_at, updated_at';

// Customer: their orders, newest first
async function findByPhone(phone) {
    const [rows] = await db.query(
        `SELECT ${ORDER_COLUMNS} FROM orders WHERE phone = ? ORDER BY id DESC LIMIT 20`, [phone]);
    return attachItems(rows);
}

// Admin: the latest 100 orders
async function findAll() {
    const [rows] = await db.query(`SELECT ${ORDER_COLUMNS} FROM orders ORDER BY id DESC LIMIT 100`);
    return attachItems(rows);
}

// One order (null if not found)
async function findById(id) {
    const [rows] = await db.query(`SELECT ${ORDER_COLUMNS} FROM orders WHERE id = ?`, [id]);
    const [order] = await attachItems(rows);
    return order || null;
}

async function updateStatus(id, status) {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
}

module.exports = { findDishes, create, findByPhone, findAll, findById, updateStatus };
