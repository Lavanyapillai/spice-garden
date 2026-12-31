import { useCallback, useEffect, useState } from 'react';
import { getSalesStats } from '../../api';
// placed → Placed
const statusLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// "2026-12-31" → "Thu 31"
function shortDay(isoDay) {
    const d = new Date(isoDay + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
}

// The Sales tab: summary cards, a 7-day bar chart, top dishes and orders by status
export default function SalesDashboard({ onLogout }) {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const res = await getSalesStats();
            if (res.status === 401) return onLogout();
            if (res.success) { setStats(res); setError(''); }
            else setError(res.message);
        } catch {
            setError('Could not reach the server');
        }
    }, [onLogout]);

    // Load now, then refresh every 30 seconds
    useEffect(() => {
        load();
        const timer = setInterval(load, 30000);
        return () => clearInterval(timer);
    }, [load]);

    if (error && !stats) return <p className="message error">{error}</p>;
    if (!stats) return <p className="empty">Loading sales...</p>;

    const { summary, days, topDishes, byStatus } = stats;
    const maxRevenue = Math.max(1, ...days.map(d => d.revenue));        // tallest bar = 100%
    const maxQty = Math.max(1, ...topDishes.map(d => d.quantity));
    const weekRevenue = days.reduce((sum, d) => sum + d.revenue, 0);

    const cards = [
        { label: "Today's revenue",   value: rupees(summary.today_revenue), icon: '💰' },
        { label: "Today's orders",    value: summary.today_orders,          icon: '🛵' },
        { label: 'Average order',     value: rupees(summary.today_avg_order), icon: '🧾' },
        { label: 'Tables booked today', value: summary.today_bookings,      icon: '📅' },
        { label: 'Last 7 days',       value: rupees(weekRevenue),           icon: '📈' },
        { label: 'All-time revenue',  value: rupees(summary.total_revenue), icon: '🏆' }
    ];

    return (
        <section className="admin-panel sales">
            <div className="sales-cards">
                {cards.map(c => (
                    <div key={c.label} className="sales-card">
                        <span className="sales-icon">{c.icon}</span>
                        <div>
                            <div className="sales-num">{c.value}</div>
                            <div className="sales-label">{c.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="sales-grid">
                <div className="sales-box">
                    <h3>Revenue — last 7 days</h3>
                    <div className="bar-chart">
                        {days.map(d => (
                            <div key={d.day} className="bar-col" title={`${d.orders} orders · ${rupees(d.revenue)}`}>
                                <span className="bar-value">{d.revenue ? rupees(d.revenue) : ''}</span>
                                <div className="bar" style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                                <span className="bar-label">{shortDay(d.day)}</span>
                                <span className="bar-sub">{d.orders} {d.orders === 1 ? 'order' : 'orders'}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="sales-box">
                    <h3>Top 5 dishes</h3>
                    {topDishes.length === 0 ? <p className="empty">No orders yet.</p> : (
                        <ol className="top-dishes">
                            {topDishes.map(d => (
                                <li key={d.name}>
                                    <div className="top-row">
                                        <span>{d.name}</span>
                                        <span className="muted">{d.quantity} sold · {rupees(d.revenue)}</span>
                                    </div>
                                    <div className="hbar"><div style={{ width: `${(d.quantity / maxQty) * 100}%` }} /></div>
                                </li>
                            ))}
                        </ol>
                    )}

                    <h3 className="sales-sub-title">Orders by status</h3>
                    <div className="status-chips">
                        {byStatus.length === 0 ? <span className="muted">No orders yet.</span> :
                            byStatus.map(s => (
                                <span key={s.status} className={`badge order-${s.status}`}>{statusLabel(s.status)}: {s.count}</span>
                            ))}
                    </div>
                </div>
            </div>
            <p className="admin-count">Cancelled and deleted orders are not counted. Refreshes every 30 seconds.</p>
        </section>
    );
}
