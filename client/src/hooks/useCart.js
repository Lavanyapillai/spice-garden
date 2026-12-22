import { useEffect, useState } from 'react';

const KEY = 'sg_cart';

// Read the saved cart from the browser (empty if nothing saved)
function loadCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch { return {}; }
}

// The shopping cart. It is an OBJECT: dish id → { id, name, price, quantity }
export default function useCart() {
    const [cart, setCart] = useState(loadCart);

    // Save the cart every time it changes (so a page refresh keeps it)
    useEffect(() => {
        try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage not available */ }
    }, [cart]);

    const add = (dish) => setCart(c => ({
        ...c,
        [dish.id]: { id: dish.id, name: dish.name, price: Number(dish.price), quantity: (c[dish.id]?.quantity || 0) + 1 }
    }));

    // Change a quantity; 0 removes the dish
    const setQty = (id, quantity) => setCart(c => {
        const next = { ...c };
        if (quantity <= 0) delete next[id];
        else next[id] = { ...next[id], quantity: Math.min(quantity, 20) };
        return next;
    });

    const clear = () => setCart({});

    const items = Object.values(cart);                                     // ARRAY for showing the list
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return { cart, items, count, total, add, setQty, clear };
}
