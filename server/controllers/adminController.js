// =====================================================
// server/controllers/adminController.js — admin APIs
// =====================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/adminModel');
const Booking = require('../models/bookingModel');
const Menu = require('../models/menuModel');
const { makeCode } = require('../utils/helpers');

const STATUSES = ['pending', 'confirmed', 'cancelled'];
const MAX_TRIES = 5;
const LOCK_MINUTES = 5;

// MAP: username -> { count, lockedUntil }  (remembers wrong login tries)
const loginAttempts = new Map();

// POST /api/admin/login
async function login(req, res) {
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Enter your username and password' });
    }

    // Is this username locked after too many wrong tries?
    const now = Date.now();
    let record = loginAttempts.get(username);
    if (record?.lockedUntil && record.lockedUntil <= now) {   // lock time is over
        loginAttempts.delete(username);
        record = undefined;
    }
    if (record?.lockedUntil) {
        const minutes = Math.ceil((record.lockedUntil - now) / 60000);
        return res.status(429).json({ success: false, message: `Too many wrong tries. Try again in ${minutes} minute(s).` });
    }

    try {
        const admin = await Admin.findByUsername(username);
        const passwordOk = admin && await bcrypt.compare(password, admin.password_hash);

        if (!passwordOk) {
            const count = (record?.count || 0) + 1;
            loginAttempts.set(username, {
                count,
                lockedUntil: count >= MAX_TRIES ? now + LOCK_MINUTES * 60000 : 0
            });
            return res.status(401).json({ success: false, message: 'Wrong username or password' });
        }

        loginAttempts.delete(username);   // correct login: forget old wrong tries
        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
        );
        res.json({ success: true, data: { token, admin: admin.username } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not log in. Please try again.' });
    }
}

// GET /api/admin/me — who is logged in
function me(req, res) {
    res.json({ success: true, data: { admin: req.admin.username } });
}

// GET /api/admin/overview — ALL the data for the dashboard in one reply
async function getOverview(req, res) {
    try {
        const [stats, bookings, menu, categories] = await Promise.all([
            Booking.getStats(),
            Booking.findAll(),
            Menu.findAll(),
            Menu.findCategories()
        ]);

        res.json({
            success: true,
            data: {
                admin: req.admin.username,
                stats,
                bookings: bookings.map(b => ({ ...b, code: makeCode(b.id) })),
                menu,
                categories
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load the dashboard data' });
    }
}

// PATCH /api/admin/bookings/:id/status   body: { "status": "confirmed" }
async function updateBookingStatus(req, res) {
    const id = Number(req.params.id);
    const status = req.body?.status;

    if (!Number.isInteger(id) || id < 1 || !STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Send a valid booking id and a status: pending, confirmed or cancelled' });
    }

    try {
        const changed = await Booking.updateStatus(id, status);
        if (!changed) {
            return res.status(404).json({ success: false, message: `Booking ${makeCode(id)} not found` });
        }
        res.json({ success: true, message: `Booking ${makeCode(id)} is now ${status}.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not update the booking' });
    }
}

// DELETE /api/admin/bookings/:id
async function deleteBooking(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ success: false, message: 'Booking id must be a positive number' });
    }

    try {
        const deleted = await Booking.remove(id);
        if (!deleted) {
            return res.status(400).json({ success: false, message: `Booking ${makeCode(id)} can't be deleted. Only cancelled or past bookings can be deleted.` });
        }
        res.json({ success: true, message: `Booking ${makeCode(id)} deleted.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not delete the booking' });
    }
}

module.exports = { login, me, getOverview, updateBookingStatus, deleteBooking };