// =====================================================
// server/scripts/loadItalianMenu.js — replaces the menu with the Italian menu
// Old dishes are SOFT-deleted (restore them any time from admin → ♻️ Deleted).
// Safe to run again: it updates dishes that already exist.
// =====================================================
require('dotenv').config();
const mysql = require('mysql2/promise');

const IMG = (id) => `https://images.unsplash.com/photo-${id}?w=600`;

// [slug, name, sort order]
const CATEGORIES = [
    ['pizza',    'Pizzas',            1],
    ['pasta',    'Pasta & Risotto',   2],
    ['salad',    'Salads',            3],
    ['starters', 'Starters & Sides',  4],
    ['piadina',  'Piadinas & Bowls',  5],
    ['dessert',  'Desserts',          6],
    ['drink',    'Beverages',         7]
];

// [category slug, name, description, price, veg? (1 = veg, 0 = non-veg), image id]
const DISHES = [
    ['pizza', 'Margherita', 'Tomato sauce, fresh mozzarella and basil.', 395, 1, '1574071318508-1cdbab80d002'],
    ['pizza', 'Paneer Tikka Pizza', 'Smoky paneer tikka, onion, capsicum and mint drizzle.', 475, 1, '1565299624946-b28f40a0ae38'],
    ['pizza', 'Corn & Olive', 'Masala sweet corn, black olives, green chilli and mozzarella.', 425, 1, '1513104890138-7c749659a591'],
    ['pizza', 'Three Cheese', 'Mozzarella, cheddar and parmesan on a garlic base.', 495, 1, '1571407970349-bc81e7e96d47'],
    ['pizza', 'Garden Loaded', 'Mushrooms, peppers, broccoli, corn, onion and olives.', 465, 1, '1595708684082-a173bb3a06c5'],
    ['pizza', 'Burrata Basil', 'A whole creamy burrata on tomato sauce with fresh basil.', 595, 1, '1604382354936-07c5d9983bd3'],
    ['pizza', 'Pepperoni Classic', 'Chicken pepperoni, mozzarella and oregano.', 525, 0, '1628840042765-356cda07504e'],
    ['pizza', 'Fiery Pepperoni', 'Pepperoni, jalapenos, red chilli and chilli oil.', 555, 0, '1594007654729-407eedc4be65'],
    ['pizza', 'Tandoori Chicken', 'Tandoori chicken, onion, green chilli and coriander.', 495, 0, '1593560708920-61dd98c46a4e'],
    ['pizza', 'Chicken Pesto', 'Basil-coriander pesto, chicken tikka and onion rings.', 515, 0, '1590947132387-155cc02f3212'],
    ['pizza', 'Chicken Overload', 'Three kinds of chicken, peppers, onion and mozzarella.', 595, 0, '1588315029754-2dd089d39a1a'],

    ['pasta', 'Penne Arrabbiata', 'Penne in a spicy garlic and chilli tomato sauce.', 345, 1, '1563379926898-05f4575a45d8'],
    ['pasta', 'Creamy Mushroom Penne', 'Penne, sauteed mushrooms, cream and parmesan.', 375, 1, '1645112411341-6c4fd023714a'],
    ['pasta', 'Pesto Spaghetti', 'Spaghetti with basil pesto, cherry tomatoes and pine nuts.', 395, 1, '1473093295043-cdd812d0e601'],
    ['pasta', 'Spinach & Ricotta Ravioli', 'Stuffed ravioli in a butter-sage tomato sauce.', 445, 1, '1611270629569-8b357cb88da9'],
    ['pasta', 'Wild Mushroom Risotto', 'Creamy arborio rice, mushrooms and parmesan.', 425, 1, '1476124369491-e7addf5db371'],
    ['pasta', 'Spaghetti Bolognese', 'Slow-cooked chicken mince ragu and parmesan.', 445, 0, '1621996346565-e3dbc646d9a9'],
    ['pasta', 'Chicken Alfredo', 'Fettuccine, grilled chicken and a creamy white sauce.', 465, 0, '1551183053-bf91a1d81141'],
    ['pasta', 'Chicken Lasagne', 'Layers of pasta, chicken ragu, bechamel and cheese.', 475, 0, '1574894709920-11b28e7367e3'],

    ['salad', 'Caprese Salad', 'Tomato, fresh mozzarella, basil and balsamic.', 295, 1, '1592417817098-8fd3d9eb14a5'],
    ['salad', 'Greek Salad', 'Cucumber, olives, feta, onion and oregano dressing.', 275, 1, '1540189549336-e6e99c3679fe'],
    ['salad', 'Chicken Caesar', 'Romaine, grilled chicken, croutons and Caesar dressing.', 345, 0, '1550304943-4f24f54ddde9'],

    ['starters', 'Garlic Bread', 'Baked with garlic butter and herbs.', 175, 1, '1619535860434-ba1d8fa12536'],
    ['starters', 'Cheesy Garlic Bread', 'Garlic bread topped with melted mozzarella.', 215, 1, '1573140247632-f8fd74997d5c'],
    ['starters', 'Bruschetta', 'Toasted bread, chopped tomato, basil and olive oil.', 225, 1, '1572695157366-5e585ab2b69f'],
    ['starters', 'Fried Mozzarella Sticks', 'Crumbed mozzarella with a marinara dip.', 265, 1, '1531749668029-2db88e4276c7'],
    ['starters', 'Peri-Peri Chicken Wings', 'Spicy wings with a garlic mayo dip.', 325, 0, '1608039755401-742074f0548d'],

    ['piadina', 'Caprese Piadina', 'Flatbread wrap with tomato, mozzarella and pesto.', 295, 1, '1626700051175-6818013e1d4f'],
    ['piadina', 'Paneer Arrabbiata Bowl', 'Herb rice, spicy tomato paneer and grilled veggies.', 345, 1, '1512621776951-a57141f2eefd'],
    ['piadina', 'Chicken Pesto Piadina', 'Flatbread wrap with grilled chicken and pesto mayo.', 325, 0, '1600891964092-4316c288032e'],
    ['piadina', 'Peri-Peri Chicken Bowl', 'Herb rice, peri-peri chicken and sauteed veggies.', 375, 0, '1543339308-43e59d6b73a6'],

    ['dessert', 'Tiramisu', 'Coffee-soaked layers with mascarpone and cocoa.', 295, 1, '1571877227200-a0d98ea607e9'],
    ['dessert', 'Chocolate Cheesecake', 'Rich baked cheesecake on a cookie base.', 275, 1, '1533134242443-d4fd215305ad'],
    ['dessert', 'Panna Cotta', 'Vanilla cream pudding with berry sauce.', 245, 1, '1488477181946-6428a0291777'],
    ['dessert', 'Choco Lava Cake', 'Warm cake with a gooey chocolate centre.', 195, 1, '1624353365286-3f8d62daad51'],

    ['drink', 'Italian Lemonade', 'Fresh lemon, mint and soda.', 155, 1, '1621263764928-df1444c5e859'],
    ['drink', 'Peach Iced Tea', 'Chilled tea with peach.', 145, 1, '1556679343-c7306c1976bc'],
    ['drink', 'Watermelon Cooler', 'Watermelon, lime and mint.', 165, 1, '1589733955941-5eeaf752f6dd'],
    ['drink', 'Cappuccino', 'Classic espresso with steamed milk.', 165, 1, '1509042239860-f550ce710b93'],
    ['drink', 'Cold Coffee', 'Creamy blended iced coffee.', 185, 1, '1461023058943-07fcbe16d735'],
    ['drink', 'Oreo Shake', 'Thick shake with Oreo cookies.', 195, 1, '1572490122747-3968b75cc699']
];

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
    });

    // 1. veg / non-veg column (needed for the menu filter later)
    const [cols] = await conn.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'menu_items' AND COLUMN_NAME = 'is_veg'`);
    if (cols.length === 0) {
        await conn.query('ALTER TABLE menu_items ADD COLUMN is_veg TINYINT(1) NOT NULL DEFAULT 1 AFTER price');
        console.log('✅ added is_veg column');
    }

    await conn.beginTransaction();
    try {
        // 2. Categories (add new ones, rename Desserts/Drinks, hide the old "Food")
        for (const [slug, name, sort] of CATEGORIES) {
            await conn.query(
                `INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order), deleted_at = NULL`,
                [name, slug, sort]);
        }
        await conn.query("UPDATE categories SET deleted_at = NOW() WHERE slug = 'food' AND deleted_at IS NULL");
        const [cats] = await conn.query('SELECT id, slug FROM categories');
        const catId = new Map(cats.map(c => [c.slug, c.id]));          // MAP: slug → category id

        // 3. Soft-delete every old dish that is not on the new menu
        const names = DISHES.map(d => d[1]);
        const [old] = await conn.query(
            'UPDATE menu_items SET deleted_at = NOW() WHERE deleted_at IS NULL AND name NOT IN (?)', [names]);
        console.log(`♻️  moved ${old.affectedRows} old dishes to Deleted`);

        // 4. Add (or update) the Italian dishes
        for (const [slug, name, description, price, isVeg, img] of DISHES) {
            await conn.query(
                `INSERT INTO menu_items (category_id, name, description, price, is_veg, image, is_available)
                 VALUES (?, ?, ?, ?, ?, ?, 1)
                 ON DUPLICATE KEY UPDATE category_id = VALUES(category_id), description = VALUES(description),
                     price = VALUES(price), is_veg = VALUES(is_veg), image = VALUES(image),
                     is_available = 1, deleted_at = NULL`,
                [catId.get(slug), name, description, price, isVeg, IMG(img)]);
        }
        await conn.commit();
        console.log(`✅ Italian menu loaded: ${DISHES.length} dishes in ${CATEGORIES.length} categories`);
    } catch (error) {
        await conn.rollback();                                          // anything failed → nothing changes
        throw error;
    } finally {
        await conn.end();
    }
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
