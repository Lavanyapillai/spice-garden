import { useCallback, useEffect, useState } from 'react';
import { getAdminOrders, updateOrderStatus } from '../../api';
import { statusLabel } from '../../utils/orderSteps';
import { formatDateTime } from '../../utils/format';

// The button for the NEXT step of each status (OBJECT: status → next step)
const NEXT = {
    placed:           { status: 'accepted',         label: 'Accept' },
    accepted:         { status: 'preparing',        label: 'Send to kitchen' },
    preparing:        { status: 'ready',            label: 'Mark ready' },
    ready:            { status: 'out_for_delivery', label: 'Out for delivery' },
    out_for_delivery: { status: 'delivered',        label: 'Delivered' }
};
const ACTIVE = Object.keys(NEXT);              // statuses that still need work

// Admin: all food orders. Active ones first, oldest first (a QUEUE: first in, first out)
export default function OrdersTable({ flash, onLogout }) {
    const [orders, setOrders] = useState([]);
    const [counts, setCounts] = useState({});
    const [show, setShow] = useState('active'); // 'active' or 'all'

    const load = useCallback(async () => {
        const res = await getAdminOrders();
        if (res.status === 401) return onLogout();
        if (res.success) { setOrders(res.orders); setCounts(res.counts); }
    }, [onLogout]);

    // Load now, then every 20 seconds so new orders appear by themselves
    useEffect(() => {
        load();
        const timer = setInterval(load, 20000);
        return () => clearInterval(timer);
    }, [load]);

    async function move(order, status) {
        if (status === 'cancelled' && !window.confirm(`Cancel order ${order.code}?`)) return;
        const res = await updateOrderStatus(order.id, status);
        if (res.status === 401) return onLogout();
        flash(res.success ? 'success' : 'error', res.message);
        load();
    }

    const active = orders.filter(o => ACTIVE.includes(o.status)).reverse();   // oldest first
    const rows = show === 'active' ? active : orders;

    return (
        <section className="admin-panel">
            <div className="admin-toolbar">
                <button className={`btn-outline ${show === 'active' ? 'on' : ''}`} onClick={() => setShow('active')}>
                    Active ({active.length})
                </button>
                <button className={`btn-outline ${show === 'all' ? 'on' : ''}`} onClick={() => setShow('all')}>
                    All ({orders.length})
                </button>
                <span className="admin-count">
                    🔔 {counts.placed || 0} new · 👨‍🍳 {counts.preparing || 0} preparing · 🛵 {counts.out_for_delivery || 0} on the way · refreshes every 20s
                </span>
            </div>

            {rows.length === 0 ? <p className="empty">No {show === 'active' ? 'active ' : ''}orders right now.</p> : (
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr><th>Order</th><th>Customer</th><th>Dishes</th><th>Total</th><th>Status</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            {rows.map(o => (
                                <tr key={o.id}>
                                    <td><strong>{o.code}</strong><div className="small">{formatDateTime(o.created_at)}</div></td>
                                    <td>
                                        <span className="cust-name">{o.customer_name}</span>
                                        <div className="small">{o.phone}</div>
                                        <div className="small">{o.address}</div>
                                    </td>
                                    <td>
                                        {o.items.map((i, n) => <div key={n}>{i.quantity} × {i.name}</div>)}
                                        {o.note && <div className="small">📝 {o.note}</div>}
                                    </td>
                                    <td className="price">₹{o.total}</td>
                                    <td><span className={`badge order-${o.status}`}>{statusLabel(o.status)}</span></td>
                                    <td>
                                        <div className="actions">
                                            {NEXT[o.status] && (
                                                <button className="btn-sm confirm" onClick={() => move(o, NEXT[o.status].status)}>
                                                    {NEXT[o.status].label}
                                                </button>
                                            )}
                                            {['placed', 'accepted'].includes(o.status) && (
                                                <button className="btn-sm cancel" onClick={() => move(o, 'cancelled')}>Cancel</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
