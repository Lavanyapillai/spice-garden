// =====================================================
// server/controllers/adminStatsController.js — Sales dashboard
// =====================================================
const Stats = require('../models/statsModel');

// GET /api/admin/stats → summary cards + last 7 days + top dishes + orders by status
async function getStats(req, res) {
    try {
        const [summary, days, topDishes, byStatus] = await Promise.all([
            Stats.summary(), Stats.last7Days(), Stats.topDishes(), Stats.byStatus()
        ]);
        res.json({ success: true, summary, days, topDishes, byStatus });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load sales numbers' });
    }
}

module.exports = { getStats };
