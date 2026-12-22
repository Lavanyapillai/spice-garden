import { useState } from 'react';
import { getMyBookings } from '../api';
import { formatDate, formatTime } from '../utils/format';

// Customer enters only their phone number and sees all their bookings
export default function BookingStatus() {
    const [phone, setPhone] = useState('');
    const [bookings, setBookings] = useState(null);   // ARRAY of booking objects (null = not searched yet)
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setChecking(true);
        setBookings(null);
        setError('');
        try {
            const res = await getMyBookings(phone.trim());
            if (res.success) setBookings(res.bookings);
            else setError(res.message);
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        } finally {
            setChecking(false);
        }
    }

    const upcoming = bookings ? bookings.filter(b => b.upcoming).reverse() : [];   // soonest first
    const past = bookings ? bookings.filter(b => !b.upcoming) : [];

    return (
        <section id="status" className="section">
            <h2 className="section-title">My Bookings</h2>
            <p className="center subtitle">Enter the phone number you used when booking.</p>

            <form className="phone-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Phone number</span>
                    <input type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value)}
                           placeholder="10-digit phone" required />
                </label>
                <button className="btn" disabled={checking}>{checking ? 'Checking...' : 'Show my bookings'}</button>
            </form>

            {error && <p className="message error center-msg">{error}</p>}

            {bookings && (
                <div className="my-bookings">
                    <h3>Upcoming ({upcoming.length})</h3>
                    {upcoming.length === 0 && <p className="muted">No upcoming bookings.</p>}
                    {upcoming.map(b => <BookingCard key={b.code} b={b} />)}

                    {past.length > 0 && <h3>Earlier ({past.length})</h3>}
                    {past.map(b => <BookingCard key={b.code} b={b} past />)}
                </div>
            )}
        </section>
    );
}

// One booking shown as a card
function BookingCard({ b, past }) {
    return (
        <div className={`booking-card ${past ? 'past' : ''}`}>
            <div>
                <strong>{formatDate(b.date)} · {formatTime(b.time)}</strong>
                <div className="muted">{b.code} · {b.name} · {b.guests} {b.guests === 1 ? 'guest' : 'guests'}</div>
            </div>
            <span className={`badge ${b.status}`}>{b.status}</span>
        </div>
    );
}
