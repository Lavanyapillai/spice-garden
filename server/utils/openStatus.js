// =====================================================
// server/utils/openStatus.js — is the restaurant open right now? (India time)
// =====================================================
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// "18:30" → "6:30 PM"
function pretty(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
}

// The server (Render) runs on UTC, so we add 5:30 to get India time
function indiaNow(now = new Date()) {
    const ist = new Date(now.getTime() + 330 * 60000);
    return { day: ist.getUTCDay(), minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes() };
}

// Is "minutes" inside this day's hours? Handles late nights like 6 PM – 1 AM.
function insideDay(row, minutes) {
    if (!row || row.is_closed) return false;
    const open = toMinutes(row.open_time), close = toMinutes(row.close_time);
    if (close > open) return minutes >= open && minutes < close;
    return minutes >= open;                       // closes after midnight: open until 23:59 today
}

// hours = rows from hoursModel.findAll()  →  { open: true/false, message: "..." }
function getOpenStatus(hours, now = new Date()) {
    const byDay = new Map(hours.map(h => [Number(h.day_of_week), h]));   // MAP: day number → that day's hours
    const { day, minutes } = indiaNow(now);
    const today = byDay.get(day);

    // Still inside yesterday's late-night hours? (e.g. yesterday 6 PM – 1 AM, now 12:30 AM)
    const yesterday = byDay.get((day + 6) % 7);
    if (yesterday && !yesterday.is_closed && toMinutes(yesterday.close_time) < toMinutes(yesterday.open_time)
        && minutes < toMinutes(yesterday.close_time)) {
        return { open: true, message: `Open now · closes at ${pretty(yesterday.close_time)}` };
    }

    if (insideDay(today, minutes)) {
        return { open: true, message: `Open now · closes at ${pretty(today.close_time)}` };
    }

    // Closed → find the next opening time
    if (today && !today.is_closed && minutes < toMinutes(today.open_time)) {
        return { open: false, message: `Closed now · opens today at ${pretty(today.open_time)}` };
    }
    for (let i = 1; i <= 7; i++) {
        const next = byDay.get((day + i) % 7);
        if (next && !next.is_closed) {
            const when = i === 1 ? 'tomorrow' : DAYS[(day + i) % 7];
            return { open: false, message: `Closed now · opens ${when} at ${pretty(next.open_time)}` };
        }
    }
    return { open: false, message: 'Closed for now' };
}

module.exports = { getOpenStatus, DAYS };
