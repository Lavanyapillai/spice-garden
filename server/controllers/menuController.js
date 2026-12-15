// =====================================================
// server/controllers/menuController.js — what each menu API does
// =====================================================
const Menu = require('../models/menuModel');

// GET /api/menu  (optional ?category=dessert)
async function getMenu(req, res) {
    const { category } = req.query;

    try {
        if (category !== undefined) {
            const categories = await Menu.findCategories();
            const slugs = categories.map(c => c.slug);          // e.g. ['food', 'dessert', 'drink']
            if (!slugs.includes(category)) {
                return res.status(400).json({
                    success: false,
                    message: `Category must be one of: ${slugs.join(', ')}`
                });
            }
        }

        const dishes = await Menu.findAll(category);
        res.json({ success: true, count: dishes.length, data: dishes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load the menu' });
    }
}

// GET /api/menu/categories
async function getCategories(req, res) {
    try {
        const categories = await Menu.findCategories();
        res.json({ success: true, data: categories });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load categories' });
    }
}

// GET /api/menu/:id
async function getMenuItem(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ success: false, message: 'Menu id must be a positive number' });
    }

    try {
        const dish = await Menu.findById(id);
        if (!dish) {
            return res.status(404).json({ success: false, message: `Menu item #${id} not found` });
        }
        res.json({ success: true, data: dish });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Could not load the menu item' });
    }
}

module.exports = { getMenu, getCategories, getMenuItem };