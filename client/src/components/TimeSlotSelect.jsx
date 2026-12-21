import { useEffect, useState } from 'react';
import { getSlots } from '../api';

// Dropdown of time slots for the chosen date, with seats left in each
export default function TimeSlotSelect({ date, guests, value, onChange, error }) {
    const [slots, setSlots] = useState([]);       // ARRAY of slot objects from the API
    const [loading, setLoading] = useState(false);

    // Load the slots again every time the date changes
    useEffect(() => {
        if (!date) { setSlots([]); return; }
        let ignore = false;                       // stops an old reply from overwriting a newer one
        setLoading(true);
        getSlots(date)
            .then(res => { if (!ignore) setSlots(res.success ? res.slots : []); })
            .catch(() => { if (!ignore) setSlots([]); })
            .finally(() => { if (!ignore) setLoading(false); });
        return () => { ignore = true; };
    }, [date]);

    const upcoming = slots.filter(s => !s.past);  // hide times that have already passed today

    let placeholder = 'Choose a time';
    if (!date) placeholder = 'Choose a date first';
    else if (loading) placeholder = 'Loading times...';
    else if (upcoming.length === 0) placeholder = 'No times left on this date';

    return (
        <label className="field">
            <span>Time</span>
            <select name="booking_time" value={value} onChange={onChange}
                    disabled={!date || loading} className={error ? 'has-error' : ''}>
                <option value="">{placeholder}</option>
                {upcoming.map(s => {
                    const tooMany = !s.full && Number(guests) > s.left;
                    return (
                        <option key={s.time} value={s.time} disabled={s.full || tooMany}>
                            {s.label} — {s.full ? 'Fully booked' : `${s.left} seats left`}
                        </option>
                    );
                })}
            </select>
            {error && <small className="error-text">{error}</small>}
        </label>
    );
}
