import { useCallback, useEffect, useRef, useState } from 'react';
import { trackOrders, getOrderStatus } from '../api';
import { ORDER_STEPS, statusLabel } from '../utils/orderSteps';
import { formatDateTime } from '../utils/format';
import { STATUS_MESSAGES, askNotificationPermission, showBrowserNotification } from '../utils/notify';

const PHONE_KEY = 'sg_track_phone';
const SYNC_EVERY = 10000;                       // check for changes every 10 seconds
const FINISHED = ['delivered', 'cancelled'];    // these orders will not change any more

// Customer sees each order's progress, updated live, with notifications
export default function TrackOrder() {
    const [phone, setPhone] = useState(() => localStorage.getItem(PHONE_KEY) || '');
    const [tracking, setTracking] = useState('');        // the phone number being watched
    const [orders, setOrders] = useState(null);          // ARRAY of order objects
    const [error, setError] = useState('');
    const [toasts, setToasts] = useState([]);            // ARRAY of on-page notifications
    const [lastSync, setLastSync] = useState(null);
    const [kick, setKick] = useState(0);                 // +1 = "check again now"
    const known = useRef(new Map());                     // MAP: order code → last status we saw

    // Show a notification on the page AND (if allowed) from the browser
    const notify = useCallback((code, status) => {
        const m = STATUS_MESSAGES[status];
        if (!m) return;
        const id = Date.now() + Math.random();
        setToasts(t => [...t, { id, text: `${m.icon} ${code}: ${m.title}`, sub: m.text }]);
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 7000);
        showBrowserNotification(`Pizza Express · ${m.title}`, `${code}: ${m.text}`);
    }, []);

    // Compare new statuses with the old ones; notify for every change
    const applyStatus = useCallback((code, status) => {
        const before = known.current.get(code);
        if (before && before !== status) notify(code, status);
        known.current.set(code, status);
    }, [notify]);

    // Load ALL orders for the phone number (silent = no "loading" message)
    const loadAll = useCallback(async (number) => {
        try {
            const res = await trackOrders(number);
            if (!res.success) { setOrders(null); setError(res.message); return; }
            res.orders.forEach(o => applyStatus(o.code, o.status));
            setOrders(res.orders);
            setError('');
            setLastSync(new Date());
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        }
    }, [applyStatus]);

    // Refresh ONE order only (not the whole page)
    async function refreshOne(code) {
        const res = await getOrderStatus(code, tracking);
        if (!res.success) return;
        applyStatus(code, res.order.status);
        setOrders(list => list.map(o => o.code === code ? { ...o, status: res.order.status } : o));
        setLastSync(new Date());
    }

    function start(event) {
        event.preventDefault();
        askNotificationPermission();
        known.current = new Map();
        localStorage.setItem(PHONE_KEY, phone.trim());
        setTracking(phone.trim());
        setKick(k => k + 1);
    }

    // Start watching when the page opens (if a phone was saved) or when an order is placed
    useEffect(() => {
        const saved = localStorage.getItem(PHONE_KEY);
        if (saved) setTracking(saved);
        const onOrder = (e) => { setPhone(e.detail); setTracking(e.detail); setKick(k => k + 1); };
        window.addEventListener('sg-order-placed', onOrder);
        return () => window.removeEventListener('sg-order-placed', onOrder);
    }, []);

    // LIVE SYNC: load now, then every 10 seconds while some order is still active
    const allDone = orders !== null && orders.every(o => FINISHED.includes(o.status));
    useEffect(() => {
        if (!tracking) return;
        loadAll(tracking);
        if (allDone) return;
        const timer = setInterval(() => loadAll(tracking), SYNC_EVERY);
        return () => clearInterval(timer);
    }, [tracking, allDone, loadAll, kick]);

    return (
        <section id="track" className="section">
            <h2 className="section-title">Track My Order</h2>
            <p className="center subtitle">Enter the phone number you used when ordering. Updates appear here live.</p>

            <form className="phone-form" onSubmit={start}>
                <label className="field">
                    <span>Phone number</span>
                    <input type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value)}
                           placeholder="10-digit phone" required />
                </label>
                <button className="btn">Track</button>
            </form>

            {error && <p className="message error center-msg">{error}</p>}

            {orders && (
                <div className="my-bookings">
                    <p className="live-note">
                        <span className={`live-dot ${allDone ? 'off' : ''}`} />
                        {allDone ? 'All orders finished' : 'Live updates on'}
                        {lastSync && ` · last checked ${lastSync.toLocaleTimeString()}`}
                    </p>
                    {orders.map(o => <OrderCard key={o.code} order={o} onRefresh={() => refreshOne(o.code)} />)}
                </div>
            )}

            <div className="toasts">
                {toasts.map(t => (
                    <div key={t.id} className="toast">
                        <strong>{t.text}</strong>
                        <span>{t.sub}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}

// One order: dishes, total, progress bar and its own refresh button
function OrderCard({ order, onRefresh }) {
    const [busy, setBusy] = useState(false);
    const current = ORDER_STEPS.findIndex(s => s.key === order.status);

    async function click() {
        setBusy(true);
        await onRefresh();
        setBusy(false);
    }

    return (
        <div className="order-card">
            <div className="order-head">
                <strong>{order.code}</strong>
                <span className="muted">{formatDateTime(order.created_at)}</span>
                <span className={`badge order-${order.status}`}>{statusLabel(order.status)}</span>
                <button className="icon-btn" onClick={click} disabled={busy} title="Refresh this order">
                    {busy ? '…' : '↻'}
                </button>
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
