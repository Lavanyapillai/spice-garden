// =====================================================
// server/routes/menu.js — menu API addresses only
// =====================================================
const express = require('express');
const { getMenu, getCategories, getMenuItem } = require('../controllers/menuController');

const router = express.Router();

router.get('/', getMenu);                  // API 2: all dishes (or one category)
router.get('/categories', getCategories);  // API 3: categories with dish counts
router.get('/:id', getMenuItem);           // API 4: one dish

module.exports = router;