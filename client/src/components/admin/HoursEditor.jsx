import { useEffect, useState } from 'react';
import { getHours, saveHours } from '../../api';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Admin "Hours" tab: set opening and closing time for each day, or mark a day closed
export default function HoursEditor({ onLogout }) {
    const [hours, setHours] = useState([]);
    const [status, setStatus] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getHours()
            .then(res => { if (res.success) { setHours(res.hours); setStatus(res.openStatus); } })
            .catch(() => setMessage({ text: 'Could not reach the server', type: 'error' }));
    }, []);

    // Change one field of one day
    function change(day, field, value) {
        setHours(list => list.map(h => h.day_of_week === day ? { ...h, [field]: value } : h));
    }

    // Copy Monday's times to every day that is open
    function copyMonday() {
        const mon = hours.find(h => h.day_of_week === 1);
        setHours(list => list.map(h => ({ ...h, open_time: mon.open_time, close_time: mon.close_time })));
    }

    async function save() {
        setSaving(true);
        try {
            const res = await saveHours(hours);
            if (res.status === 401) return onLogout();
            if (res.success) { setHours(res.hours); setStatus(res.openStatus); }
            setMessage({ text: res.message, type: res.success ? 'success' : 'error' });
        } catch {
            setMessage({ text: 'Could not reach the server', type: 'error' });
        } finally {
            setSaving(false);
        }
    }

    if (!hours.length) return <p className="empty">{message.text || 'Loading hours...'}</p>;

    return (
        <section className="admin-panel">
            {status && (
                <p className={`hours-now ${status.open ? 'is-open' : 'is-closed'}`}>
                    <span className="dot" /> Right now: {status.message}
                </p>
            )}
            <table className="admin-table hours-table">
                <thead>
                    <tr><th>Day</th><th>Closed all day</th><th>Opens</th><th>Closes</th></tr>
                </thead>
                <tbody>
                    {hours.map(h => (
                        <tr key={h.day_of_week} className={h.is_closed ? 'row-muted' : ''}>
                            <td><strong>{DAYS[h.day_of_week]}</strong></td>
                            <td>
                                <input type="checkbox" checked={!!h.is_closed}
                                    onChange={e => change(h.day_of_week, 'is_closed', e.target.checked ? 1 : 0)} />
                            </td>
                            <td><input type="time" value={h.open_time} disabled={!!h.is_closed}
                                onChange={e => change(h.day_of_week, 'open_time', e.target.value)} /></td>
                            <td><input type="time" value={h.close_time} disabled={!!h.is_closed}
                                onChange={e => change(h.day_of_week, 'close_time', e.target.value)} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="admin-count">Tip: if closing time is earlier than opening time (e.g. 6 PM – 1 AM), it means after midnight.</p>
            <div className="hours-actions">
                <button className="btn btn-outline" onClick={copyMonday}>Copy Monday to all days</button>
                <button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving...' : '💾 Save hours'}</button>
            </div>
            {message.text && <p className={`message ${message.type}`}>{message.text}</p>}
        </section>
    );
}
