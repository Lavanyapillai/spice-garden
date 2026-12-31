// =====================================================
// server/controllers/adminMenuController.js
// Admin: list, add, edit, hide/show and delete dishes
// =====================================================
const Menu = require('../models/adminMenuModel');

// Check the form data sent by the admin
function validateDish(body) {
    const errors = {};
    const dish = {
        name:        String(body.name || '').trim(),
        description: String(body.description || '').trim(),
        image:       String(body.image || '').trim(),
        price:       Number(body.price),
        category_id: Number(body.category_id),
        is_veg:      [true, 1, "1"].includes(body.is_veg) ? 1 : 0       // 1 = veg, 0 = non-veg
    };

    if (dish.name.length < 2 || dish.name.length > 100)
        errors.name = 'Name must be 2 to 100 characters';
    if (!Number.isFinite(dish.price) || dish.price <= 0 || dish.price > 100000)
        errors.price = 'Price must be between 1 and 100000';
    if (!Number.isInteger(dish.category_id) || dish.category_id < 1)
        errors.category_id = 'Please choose a category';
    if (dish.description.length > 255)
        errors.description = 'Description can be at most 255 characters';
    if (dish.image.length > 255)
        errors.image = 'Image link can be at most 255 characters';

    return { errors, dish };
}

// Read :id from the URL (null if it is not a proper number)
function getId(req) {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/admin/menu → all dishes (visible + hidden)
async function listDishes(req, res) {
    const dishes = await Menu.findAll();
    res.json({ success: true, count: dishes.length, dishes });
}

// POST /api/admin/menu → add a dish
async function addDish(req, res) {
    const { errors, dish } = validateDish(req.body || {});
    if (Object.keys(errors).length) return res.status(400).json({ success: false, errors });
    if (!(await Menu.categoryExists(dish.category_id)))
        return res.status(400).json({ success: false, errors: { category_id: 'Category not found' } });

    const id = await Menu.create(dish);
    res.status(201).json({ success: true, message: 'Dish added', dish: await Menu.findById(id) });
}

// PUT /api/admin/menu/:id → edit a dish
async function editDish(req, res) {
    const id = getId(req);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid dish id' });
    if (!(await Menu.findById(id))) return res.status(404).json({ success: false, message: 'Dish not found' });

    const { errors, dish } = validateDish(req.body || {});
    if (Object.keys(errors).length) return res.status(400).json({ success: false, errors });
    if (!(await Menu.categoryExists(dish.category_id)))
        return res.status(400).json({ success: false, errors: { category_id: 'Category not found' } });

    await Menu.update(id, dish);
    res.json({ success: true, message: 'Dish updated', dish: await Menu.findById(id) });
}

// PATCH /api/admin/menu/:id/visibility → hide or show a dish
async function setVisibility(req, res) {
    const id = getId(req);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid dish id' });

    const { is_available } = req.body || {};
    if (typeof is_available !== 'boolean')
        return res.status(400).json({ success: false, message: 'is_available must be true or false' });
    if (!(await Menu.findById(id))) return res.status(404).json({ success: false, message: 'Dish not found' });

    await Menu.setAvailable(id, is_available);
    res.json({ success: true, message: is_available ? 'Dish is now visible' : 'Dish is now hidden' });
}

// DELETE /api/admin/menu/:id → delete a dish forever
async function deleteDish(req, res) {
    const id = getId(req);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid dish id' });
    if (!(await Menu.findById(id))) return res.status(404).json({ success: false, message: 'Dish not found' });

    await Menu.remove(id);
    res.json({ success: true, message: 'Dish deleted' });
}

module.exports = { listDishes, addDish, editDish, setVisibility, deleteDish };
