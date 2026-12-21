// =====================================================
// src/utils/format.js — make dates and times easy to read
// =====================================================

// "2026-12-20" -> "20 Dec 2026"
export function formatDate(value) {
    if (!value) return '';
    const date = new Date(String(value).slice(0, 10) + 'T00:00:00');
    return isNaN(date) ? String(value)
        : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// "19:30:00" -> "7:30 PM"
export function formatTime(value) {
    if (!value) return '';
    const [h, m] = String(value).split(':').map(Number);
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

// "2026-12-16 14:05:00" -> "16 Dec 2026, 2:05 PM"
export function formatDateTime(value) {
    if (!value) return '';
    const [date, time] = String(value).split(/[ T]/);
    return `${formatDate(date)}, ${formatTime(time)}`;
}

// Today as "2026-12-21"
export const todayString = () => new Date().toLocaleDateString('en-CA');