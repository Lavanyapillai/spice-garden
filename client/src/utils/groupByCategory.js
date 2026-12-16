// =====================================================
// src/utils/groupByCategory.js
// Turns an ARRAY of dishes into a MAP:
//   "Food"     -> [dish, dish, ...]
//   "Desserts" -> [dish, ...]
// A Map keeps the categories in the same order they arrive.
// =====================================================
export function groupByCategory(dishes) {
    const groups = new Map();

    for (const dish of dishes) {
        if (!groups.has(dish.category_name)) {
            groups.set(dish.category_name, []);   // first dish of this category
        }
        groups.get(dish.category_name).push(dish);
    }

    return groups;
}