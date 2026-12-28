// The steps of a food order, in order (same as the server's ORDER_STEPS)
export const ORDER_STEPS = [
    { key: 'placed',           label: 'Placed',           icon: '🧾' },
    { key: 'accepted',         label: 'Accepted',         icon: '✅' },
    { key: 'preparing',        label: 'Preparing',        icon: '👨‍🍳' },
    { key: 'ready',            label: 'Ready',            icon: '📦' },
    { key: 'out_for_delivery', label: 'Out for delivery', icon: '🛵' },
    { key: 'delivered',        label: 'Delivered',        icon: '🎉' }
];

// "out_for_delivery" → "Out for delivery"
export const statusLabel = (key) =>
    key === 'cancelled' ? 'Cancelled' : (ORDER_STEPS.find(s => s.key === key)?.label || key);
