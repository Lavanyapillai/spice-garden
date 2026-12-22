import { useState } from 'react';
import { trackOrders } from '../api';
import { ORDER_STEPS, statusLabel } from '../utils/orderSteps';
import { formatDateTime } from '../utils/format';

// Customer enters their phone number and sees each order's progress
export default function TrackOrder() {
    const [phone, setPhone] = useState('');
    const [orders, setOrders] = useState(null);    // ARRAY of order objects
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    async function check(e) {
        e?.preventDefault();
        setChecking(true);
        setError('');
        try {
            const res = await trackOrders(phone.trim());
            if (res.success) setOrders(res.orders);
            else { setOrders(null); setError(res.message); }
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        } finally {
            setChecking(false);
        }
    }

    return (
        <section id="track" className="section">
            <h2 className="section-title">Track My Order</h2>
            <p className="center subtitle">Enter the phone number you used when ordering.</p>

            <form className="phone-form" onSubmit={check}>
                <label className="field">
                    <span>Phone number</span>
                    <input type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value)}
                           placeholder="10-digit phone" required />
                </label>
                <button className="btn" disabled={checking}>{checking ? 'Checking...' : 'Track'}</button>
            </form>

            {error && <p className="message error center-msg">{error}</p>}

            {orders && (
                <div className="my-bookings">
                    {orders.map(o => <OrderCard key={o.code} order={o} />)}
                    <button className="btn-outline refresh" onClick={() => check()}>↻ Refresh status</button>
                </div>
            )}
        </section>
    );
}

// One order: dishes, total and a progress bar of the steps
function OrderCard({ order }) {
    const current = ORDER_STEPS.findIndex(s => s.key === order.status);
    return (
        <div className="order-card">
            <div className="order-head">
                <strong>{order.code}</strong>
                <span className="muted">{formatDateTime(order.created_at)}</span>
                <span className={`badge order-${order.status}`}>{statusLabel(order.status)}</span>
            </div>
            <div className="muted">
                {order.items.map(i => `${i.quantity} × ${i.name}`).join(', ')} · <strong>₹{order.total}</strong>
            </div>

            {order.status !== 'cancelled' && (
                <ol className="order-steps">
                    {ORDER_STEPS.map((s, i) => (
                        <li key={s.key} className={i <= current ? 'done' : ''}>
                            <span>{s.icon}</span>{s.label}
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
