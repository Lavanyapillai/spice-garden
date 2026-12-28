// What to tell the customer for each new status (OBJECT: status → message)
export const STATUS_MESSAGES = {
    accepted:         { icon: '✅', title: 'Order accepted',    text: 'The restaurant has accepted your order.' },
    preparing:        { icon: '👨‍🍳', title: 'Being prepared',    text: 'The kitchen is cooking your food.' },
    ready:            { icon: '📦', title: 'Order ready',       text: 'Your food is packed and ready.' },
    out_for_delivery: { icon: '🛵', title: 'Out for delivery',  text: 'Your order is on its way!' },
    delivered:        { icon: '🎉', title: 'Delivered',         text: 'Enjoy your meal!' },
    cancelled:        { icon: '❌', title: 'Order cancelled',   text: 'Your order was cancelled by the restaurant.' }
};

// Ask the browser once if we may show notifications (must be called from a click)
export function askNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
    }
}

// Show a browser (system) notification, if the customer allowed it
export function showBrowserNotification(title, body) {
    try {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body });
        }
    } catch { /* some browsers block this — the on-page message still shows */ }
}
