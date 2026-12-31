// =====================================================
// server/models/statsModel.js — numbers for the Sales dashboard
// Cancelled and deleted orders are never counted.
// =====================================================
const db = require('../db');

const VALID = "o.status <> 'cancelled' AND o.deleted_at IS NULL";

// Today's numbers + all-time totals
async function summary() {
    const [[today]] = await db.query(
        `SELECT COUNT(*) AS orders, COALESCE(SUM(o.total), 0) AS revenue
         FROM orders o WHERE ${VALID} AND DATE(o.created_at) = CURDATE()`);
    const [[all]] = await db.query(
        `SELECT COUNT(*) AS orders, COALESCE(SUM(o.total), 0) AS revenue
         FROM orders o WHERE ${VALID}`);
    const [[bookings]] = await db.query(
        `SELECT COUNT(*) AS today FROM reservations
         WHERE deleted_at IS NULL AND status <> 'cancelled' AND booking_date = CURDATE()`);

    const todayOrders = Number(today.orders), todayRevenue = Number(today.revenue);
    return {
        today_orders: todayOrders,
        today_revenue: todayRevenue,
        today_avg_order: todayOrders ? Math.round(todayRevenue / todayOrders) : 0,
        today_bookings: Number(bookings.today),
        total_orders: Number(all.orders),
        total_revenue: Number(all.revenue)
    };
}

// Orders and revenue for each of the last 7 days (days with no orders are filled with 0)
async function last7Days() {
    const [rows] = await db.query(
        `SELECT DATE_FORMAT(o.created_at, '%Y-%m-%d') AS day, COUNT(*) AS orders, SUM(o.total) AS revenue
         FROM orders o
         WHERE ${VALID} AND o.created_at >= CURDATE() - INTERVAL 6 DAY
         GROUP BY day ORDER BY day`);
    const byDay = new Map(rows.map(r => [r.day, r]));          // MAP: "2026-12-31" → that day's numbers

    const [[{ today }]] = await db.query("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS today");
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() - i);
        const key = d.toISOString().slice(0, 10);
        const r = byDay.get(key);
        days.push({ day: key, orders: r ? Number(r.orders) : 0, revenue: r ? Number(r.revenue) : 0 });
    }
    return days;
}

// The 5 best-selling dishes (by quantity)
async function topDishes() {
    const [rows] = await db.query(
        `SELECT oi.dish_name AS name, SUM(oi.quantity) AS quantity, SUM(oi.quantity * oi.price) AS revenue
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE ${VALID}
         GROUP BY oi.dish_name
         ORDER BY quantity DESC
         LIMIT 5`);
    return rows.map(r => ({ name: r.name, quantity: Number(r.quantity), revenue: Number(r.revenue) }));
}

// How many orders are in each status (all time)
async function byStatus() {
    const [rows] = await db.query(
        'SELECT status, COUNT(*) AS count FROM orders WHERE deleted_at IS NULL GROUP BY status');
    return rows.map(r => ({ status: r.status, count: Number(r.count) }));
}

module.exports = { summary, last7Days, topDishes, byStatus };
