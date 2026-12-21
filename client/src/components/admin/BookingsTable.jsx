import { useState } from 'react';
import { sortBookings } from '../../utils/sortBookings';
import { formatDate, formatTime, formatDateTime, todayString } from '../../utils/format';

// ARRAY of objects: the table columns (all of them can be sorted)
const COLUMNS = [
    { key: 'code',         label: 'Code' },
    { key: 'full_name',    label: 'Customer' },
    { key: 'phone',        label: 'Phone' },
    { key: 'booking_date', label: 'Date & time' },
    { key: 'guests',       label: 'Guests' },
    { key: 'status',       label: 'Status' },
    { key: 'created_at',   label: 'Booked on' }
];

const STATUS_FILTERS = ['all', 'pending', 'confirmed', 'cancelled'];

// Bookings table with search, status filter and click-to-sort columns
export default function BookingsTable({ bookings, onStatus, onDelete }) {
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sort, setSort] = useState({ key: 'booking_date', direction: 'desc' });   // OBJECT

    // Click a heading: same column -> flip direction, new column -> ascending
    function handleSort(key) {
        setSort(prev => prev.key === key
            ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
            : { key, direction: 'asc' });
    }

    // 1) filter by status, 2) search, 3) sort
    const search = query.trim().toLowerCase();
    const filtered = bookings
        .filter(b => statusFilter === 'all' || b.status === statusFilter)
        .filter(b => !search || [b.code, b.full_name, b.phone, b.email]
            .some(value => String(value).toLowerCase().includes(search)));
    const rows = sortBookings(filtered, sort.key, sort.direction);

    const today = todayString();

    return (
        <section className="admin-panel">
            <div className="admin-toolbar">
                <input className="admin-search" placeholder="🔍 Search name, phone, email or code"
                       value={query} onChange={e => setQuery(e.target.value)} />
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                    {STATUS_FILTERS.map(s => (
                        <option key={s} value={s}>{s === 'all' ? 'All statuses' : s[0].toUpperCase() + s.slice(1)}</option>
                    ))}
                </select>
                <span className="admin-count">Showing {rows.length} of {bookings.length} bookings</span>
            </div>

            {rows.length === 0 ? (
                <p className="center empty">No bookings match.</p>
            ) : (
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                {COLUMNS.map(col => (
                                    <th key={col.key} onClick={() => handleSort(col.key)} className="sortable"
                                        title="Click to sort">
                                        {col.label}
                                        <span className="sort-arrow">
                                            {sort.key === col.key ? (sort.direction === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}
                                        </span>
                                    </th>
                                ))}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(b => {
                                const isPast = String(b.booking_date) < today;
                                return (
                                    <tr key={b.id}>
                                        <td className="code">{b.code}</td>
                                        <td>
                                            <div className="cust-name">{b.full_name}</div>
                                            <div className="small">{b.email}</div>
                                            {b.special_request && <div className="small note">“{b.special_request}”</div>}
                                        </td>
                                        <td>{b.phone}</td>
                                        <td>
                                            {formatDate(b.booking_date)}
                                            <div className="small">{formatTime(b.booking_time)}{isPast && ' · Past'}</div>
                                        </td>
                                        <td className="center">{b.guests}</td>
                                        <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                                        <td className="small">{formatDateTime(b.created_at)}</td>
                                        <td>
                                            <div className="actions">
                                                {b.status === 'pending' && (
                                                    <button className="btn-sm confirm" onClick={() => onStatus(b, 'confirmed')}>Confirm</button>
                                                )}
                                                {b.status !== 'cancelled' && (
                                                    <button className="btn-sm cancel" onClick={() => onStatus(b, 'cancelled')}>Cancel</button>
                                                )}
                                                {b.status === 'cancelled' && (
                                                    <button className="btn-sm restore" onClick={() => onStatus(b, 'pending')}>Restore</button>
                                                )}
                                                {(b.status === 'cancelled' || isPast) && (
                                                    <button className="btn-sm delete" onClick={() => onDelete(b)}>Delete</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}