import { useCallback, useEffect, useState } from 'react';
import { getTrash, restoreDish, restoreBooking } from '../../api';
import { formatDate, formatTime, formatDateTime } from '../../utils/format';

// The "Deleted" tab: soft-deleted dishes and bookings, each with a Restore button
export default function TrashTable({ flash, onLogout, onChanged }) {
    const [trash, setTrash] = useState({ dishes: [], bookings: [] });   // OBJECT with 2 ARRAYS
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        const res = await getTrash();
        if (res.status === 401) return onLogout();
        if (res.success) setTrash({ dishes: res.dishes, bookings: res.bookings });
        setLoading(false);
    }, [onLogout]);

    useEffect(() => { load(); }, [load]);

    async function restore(kind, item) {
        const res = kind === 'dish' ? await restoreDish(item.id) : await restoreBooking(item.id);
        if (res.status === 401) return onLogout();
        flash(res.success ? 'success' : 'error', res.message);
        load();          // refresh this tab
        onChanged();     // refresh the dashboard counts and lists
    }

    if (loading) return <p className="empty">Loading deleted items...</p>;

    return (
        <section className="admin-panel">
            <p className="admin-count">
                Deleted items are hidden from the website but kept in the database (deleted_at is filled in).
                Restore puts them back.
            </p>

            <h3 className="trash-title">🍛 Deleted dishes ({trash.dishes.length})</h3>
            {trash.dishes.length === 0 ? <p className="empty">No deleted dishes.</p> : (
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr><th>#</th><th>Dish</th><th>Category</th><th>Price</th><th>Deleted at</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {trash.dishes.map(d => (
                                <tr key={d.id}>
                                    <td>{d.id}</td>
                                    <td className="cust-name">{d.name}</td>
                                    <td>{d.category_name}</td>
                                    <td className="price">₹{d.price}</td>
                                    <td>{formatDateTime(d.deleted_at)}</td>
                                    <td><button className="btn-sm restore" onClick={() => restore('dish', d)}>♻️ Restore</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <h3 className="trash-title">📅 Deleted bookings ({trash.bookings.length})</h3>
            {trash.bookings.length === 0 ? <p className="empty">No deleted bookings.</p> : (
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr><th>Code</th><th>Customer</th><th>Date &amp; time</th><th>Guests</th><th>Status</th><th>Deleted at</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {trash.bookings.map(b => (
                                <tr key={b.id}>
                                    <td><strong>{b.code}</strong></td>
                                    <td>
                                        <span className="cust-name">{b.full_name}</span>
                                        <div className="small">{b.phone}</div>
                                    </td>
                                    <td>{formatDate(b.booking_date)} · {formatTime(b.booking_time)}</td>
                                    <td>{b.guests}</td>
                                    <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                                    <td>{formatDateTime(b.deleted_at)}</td>
                                    <td><button className="btn-sm restore" onClick={() => restore('booking', b)}>♻️ Restore</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
