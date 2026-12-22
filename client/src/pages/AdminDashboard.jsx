import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOverview, updateBookingStatus, deleteBooking, clearToken } from '../api';
import BookingsTable from '../components/admin/BookingsTable';
import MenuTable from '../components/admin/MenuTable';
import CategoriesTable from '../components/admin/CategoriesTable';
import OrdersTable from '../components/admin/OrdersTable';

// ARRAY of objects: the summary cards to show
const CARDS = [
    { key: 'total',     label: 'Total bookings', icon: '📖', className: '' },
    { key: 'pending',   label: 'Pending',        icon: '⏳', className: 'pending' },
    { key: 'confirmed', label: 'Confirmed',      icon: '✅', className: 'confirmed' },
    { key: 'cancelled', label: 'Cancelled',      icon: '❌', className: 'cancelled' },
    { key: 'today',     label: 'Bookings today', icon: '📅', className: '' }
];

// The "all data" page (address: /admin)
export default function AdminDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);          // OBJECT: { admin, stats, bookings, menu, categories }
    const [tab, setTab] = useState('bookings');
    const [error, setError] = useState('');
    const [message, setMessage] = useState(null);    // { type, text }

    const logout = useCallback(() => {
        clearToken();
        navigate('/admin/login', { replace: true });
    }, [navigate]);

    // Load ALL the data from GET /api/admin/overview
    const loadData = useCallback(async () => {
        try {
            const res = await getOverview();
            if (res.status === 401) return logout();          // token missing or expired
            if (res.success) setData(res.data);
            else setError(res.message);
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        }
    }, [logout]);

    useEffect(() => { loadData(); }, [loadData]);

    // Shows a green/red message for 4 seconds
    const flash = useCallback((type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 4000);
    }, []);

    // Confirm / Cancel / Restore
    async function handleStatus(booking, status) {
        if (status === 'cancelled' && !window.confirm(`Cancel booking ${booking.code}?`)) return;
        const res = await updateBookingStatus(booking.id, status);
        if (res.status === 401) return logout();
        flash(res.success ? 'success' : 'error', res.message);
        loadData();
    }

    // Delete (only cancelled or past bookings)
    async function handleDelete(booking) {
        if (!window.confirm(`Permanently delete booking ${booking.code}? This cannot be undone.`)) return;
        const res = await deleteBooking(booking.id);
        if (res.status === 401) return logout();
        flash(res.success ? 'success' : 'error', res.message);
        loadData();
    }

    if (error) return <div className="admin-page"><p className="message error">{error}</p></div>;
    if (!data) return <div className="admin-page"><p className="center">Loading dashboard...</p></div>;

    // ARRAY of objects: the tabs and how many items each has
    const tabs = [
        { key: 'orders',     label: '🛵 Orders' },
        { key: 'bookings',   label: 'Bookings',   count: data.bookings.length },
        { key: 'menu',       label: 'Menu',       count: data.menu.length },
        { key: 'categories', label: 'Categories', count: data.categories.length }
    ];

    return (
        <div className="admin-page">
            <header className="admin-topbar">
                <div className="logo">Spice Garden <span>Admin</span></div>
                <div className="admin-topbar-right">
                    <Link to="/">View website</Link>
                    <span>👤 {data.admin}</span>
                    <button className="btn-outline" onClick={logout}>Log out</button>
                </div>
            </header>

            <main className="admin-main">
                <section className="stat-cards">
                    {CARDS.map(card => (
                        <div key={card.key} className={`stat-card ${card.className}`}>
                            <span className="stat-icon">{card.icon}</span>
                            <div>
                                <div className="stat-num">{data.stats[card.key]}</div>
                                <div className="stat-label">{card.label}</div>
                            </div>
                        </div>
                    ))}
                </section>

                {message && <p className={`message ${message.type}`}>{message.text}</p>}

                <nav className="admin-tabs">
                    {tabs.map(t => (
                        <button key={t.key} className={`admin-tab ${tab === t.key ? 'active' : ''}`}
                                onClick={() => setTab(t.key)}>
                            {t.label}{t.count !== undefined && ` (${t.count})`}
                        </button>
                    ))}
                </nav>

                {tab === 'bookings' && (
                    <BookingsTable bookings={data.bookings} onStatus={handleStatus} onDelete={handleDelete} />
                )}
                {tab === 'menu' && (
                    <MenuTable categories={data.categories} flash={flash} onLogout={logout} onChanged={loadData} />
                )}
                {tab === 'categories' && <CategoriesTable categories={data.categories} />}
                {tab === 'orders' && <OrdersTable flash={flash} onLogout={logout} />}
            </main>
        </div>
    );
}
