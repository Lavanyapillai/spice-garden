import { useEffect, useState } from 'react';
import { getHours } from '../api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "18:30" → "6:30 PM"
function pretty(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

// Small "Open now / Closed" pill for customers. Click it to see the week's hours.
export default function OpenBadge() {
    const [data, setData] = useState(null);
    const [showWeek, setShowWeek] = useState(false);

    useEffect(() => {
        const load = () => getHours().then(res => res.success && setData(res)).catch(() => {});
        load();
        const timer = setInterval(load, 60000);          // check again every minute
        return () => clearInterval(timer);
    }, []);

    if (!data || window.location.pathname.startsWith('/admin')) return null;
    const { openStatus: status, hours } = data;
    const today = new Date().getDay();

    return (
        <div className="open-badge-wrap">
            {showWeek && (
                <div className="open-week">
                    <strong>Opening hours</strong>
                    {hours.map(h => (
                        <div key={h.day_of_week} className={h.day_of_week === today ? 'today' : ''}>
                            <span>{DAYS[h.day_of_week]}</span>
                            <span>{h.is_closed ? 'Closed' : `${pretty(h.open_time)} – ${pretty(h.close_time)}`}</span>
                        </div>
                    ))}
                </div>
            )}
            <button className={`open-badge ${status.open ? 'is-open' : 'is-closed'}`} onClick={() => setShowWeek(s => !s)}>
                <span className="dot" /> {status.message}
            </button>
        </div>
    );
}
