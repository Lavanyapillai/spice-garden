import { useState } from 'react';
import { getBookingStatus } from '../api';

// Customer checks a booking with its code + phone number
export default function BookingStatus() {
    const [code, setCode] = useState('');
    const [phone, setPhone] = useState('');
    const [booking, setBooking] = useState(null);   // OBJECT with the booking details
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setChecking(true);
        setBooking(null);
        setError('');

        try {
            const res = await getBookingStatus(code.trim(), phone.trim());
            if (res.success) setBooking(res.data);
            else setError(res.message);
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        } finally {
            setChecking(false);
        }
    }

    return (
        <section id="status" className="section">
            <h2 className="section-title">My Booking</h2>
            <p className="center subtitle">Enter your booking code and phone number.</p>

            <form className="status-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Booking code</span>
                    <input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. SG-0001" required />
                </label>
                <label className="field">
                    <span>Phone number</span>
                    <input type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value)}
                           placeholder="10-digit phone" required />
                </label>

                {error && <p className="message error">{error}</p>}

                <div className="form-actions">
                    <button className="btn" disabled={checking}>
                        {checking ? 'Checking...' : 'Check Booking'}
                    </button>
                </div>
            </form>

            {booking && (
                <div className="status-card">
                    <dl>
                        <dt>Code</dt>   <dd>{booking.code}</dd>
                        <dt>Name</dt>   <dd>{booking.name}</dd>
                        <dt>Date</dt>   <dd>{booking.date}</dd>
                        <dt>Time</dt>   <dd>{String(booking.time).slice(0, 5)}</dd>
                        <dt>Guests</dt> <dd>{booking.guests}</dd>
                        <dt>Status</dt> <dd><span className={`badge ${booking.status}`}>{booking.status}</span></dd>
                    </dl>
                </div>
            )}
        </section>
    );
}