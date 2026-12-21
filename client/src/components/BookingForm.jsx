import { useState } from 'react';
import { createBooking } from '../api';
import TimeSlotSelect from './TimeSlotSelect';
// The empty form: an OBJECT with one key for each field
const EMPTY_FORM = {
    full_name: '',
    email: '',
    phone: '',
    booking_date: '',
    booking_time: '',
    guests: 2,
    special_request: ''
};

export default function BookingForm() {
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});       // OBJECT: field name -> mistake message
    const [message, setMessage] = useState(null);   // { type: 'success' or 'error', text }
    const [sending, setSending] = useState(false);

    // Runs every time the user types in a box
    function handleChange(event) {
        const { name, value } = event.target;
        const next = { ...form, [name]: value };      // copy the object, change one field
        if (name === 'booking_date') next.booking_time = '';   // new date → choose the time again
        setForm(next);        setErrors({ ...errors, [name]: undefined });  // remove that field's old mistake
    }

    // Runs when the user clicks "Book Now"
    async function handleSubmit(event) {
        event.preventDefault();                       // stop the page from reloading
        setSending(true);
        setMessage(null);

        try {
            const res = await createBooking({ ...form, guests: Number(form.guests) });

            if (res.success) {
                setMessage({ type: 'success', text: `${res.message} Your booking code is ${res.data.code}. Keep it to check your booking.` });
                setForm(EMPTY_FORM);
                setErrors({});
            } else {
                setErrors(res.errors || {});          // show the mistakes the API found
                setMessage({ type: 'error', text: res.message });
            }
        } catch {
            setMessage({ type: 'error', text: 'Could not reach the server. Is the Node API running?' });
        } finally {
            setSending(false);
        }
    }

    const today = new Date().toLocaleDateString('en-CA');   // e.g. "2026-12-16"

    return (
        <section id="book" className="section section-alt">
            <h2 className="section-title">Book a Table</h2>
            <p className="center subtitle">Get 10% off when you book in advance.</p>

            <form className="booking-form" onSubmit={handleSubmit} noValidate>
                <Field label="Full name" name="full_name" value={form.full_name}
                       onChange={handleChange} error={errors.full_name} placeholder="e.g. Rahul Sharma" />
                <Field label="Email" type="email" name="email" value={form.email}
                       onChange={handleChange} error={errors.email} placeholder="you@example.com" />
                <Field label="Phone (10 digits)" type="tel" name="phone" maxLength={10} value={form.phone}
                       onChange={handleChange} error={errors.phone} placeholder="9876543210" />
                <Field label="Number of guests" type="number" name="guests" min={1} max={20} value={form.guests}
                       onChange={handleChange} error={errors.guests} />
                <Field label="Date" type="date" name="booking_date" min={today} value={form.booking_date}
                       onChange={handleChange} error={errors.booking_date} />
                                <TimeSlotSelect date={form.booking_date} guests={form.guests} value={form.booking_time}
                                onChange={handleChange} error={errors.booking_time} />

                <label className="field full">
                    <span>Special request (optional)</span>
                    <textarea name="special_request" rows={3} maxLength={300}
                              value={form.special_request} onChange={handleChange}
                              className={errors.special_request ? 'has-error' : ''}
                              placeholder="e.g. Window seat, birthday celebration" />
                    {errors.special_request && <small className="error-text">{errors.special_request}</small>}
                </label>

                {message && <p className={`message ${message.type}`}>{message.text}</p>}

                <div className="form-actions">
                    <button className="btn" disabled={sending}>
                        {sending ? 'Booking...' : 'Book Now'}
                    </button>
                </div>
            </form>
        </section>
    );
}

// One labelled input box, with its mistake shown underneath
function Field({ label, error, ...inputProps }) {
    return (
        <label className="field">
            <span>{label}</span>
            <input {...inputProps} className={error ? 'has-error' : ''} />
            {error && <small className="error-text">{error}</small>}
        </label>
    );
}