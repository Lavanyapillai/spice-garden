// =====================================================
// server/routes/hours.js — public opening hours
// =====================================================
const express = require('express');
const { getHours } = require('../controllers/hoursController');

const router = express.Router();
router.get('/', getHours);          // GET /api/hours

module.exports = router;
