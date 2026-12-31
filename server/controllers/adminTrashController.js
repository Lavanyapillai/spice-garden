// =====================================================
// server/controllers/adminTrashController.js — see and restore deleted items
// =====================================================
const Trash = require('../models/trashModel');
const { makeCode } = require('../utils/helpers');

// GET /api/admin/trash → deleted dishes + deleted bookings
async function listDeleted(req, res) {
    const [dishes, bookings] = await Promise.all([Trash.findDeletedDishes(), Trash.findDeletedBookings()]);
    res.json({
        success: true,
        dishes,
        bookings: bookings.map(b => ({ ...b, code: makeCode(b.id) }))
    });
}

// Reads :id from the URL (null if it is not a proper number)
function getId(req) {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// PATCH /api/admin/trash/dishes/:id/restore
async function restoreDish(req, res) {
    const id = getId(req);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid dish id' });
    if (!(await Trash.restoreDish(id))) {
        return res.status(404).json({ success: false, message: 'This dish is not in Deleted items' });
    }
    res.json({ success: true, message: 'Dish restored. It is back on the menu (if it is set to Visible).' });
}

// PATCH /api/admin/trash/bookings/:id/restore
async function restoreBooking(req, res) {
    const id = getId(req);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid booking id' });
    if (!(await Trash.restoreBooking(id))) {
        return res.status(404).json({ success: false, message: 'This booking is not in Deleted items' });
    }
    res.json({ success: true, message: `Booking ${makeCode(id)} restored` });
}

module.exports = { listDeleted, restoreDish, restoreBooking };
