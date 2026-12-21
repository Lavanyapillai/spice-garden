// =====================================================
// src/utils/sortBookings.js — sorting for the bookings table
// =====================================================

// OBJECT: the order statuses should appear in when sorting by status
const STATUS_ORDER = { pending: 1, confirmed: 2, cancelled: 3 };

// The value to compare for each column
function valueFor(booking, key) {
    switch (key) {
        case 'code':         return booking.id;                                    // SG-0001 -> 1
        case 'booking_date': return `${booking.booking_date} ${booking.booking_time}`; // date, then time
        case 'status':       return STATUS_ORDER[booking.status] ?? 99;
        case 'guests':       return Number(booking.guests);
        default:             return booking[key] ?? '';
    }
}

// Returns a NEW sorted array (the original array is not changed)
export function sortBookings(bookings, key, direction) {
    const sorted = [...bookings];

    sorted.sort((a, b) => {
        const x = valueFor(a, key);
        const y = valueFor(b, key);

        const result = (typeof x === 'number' && typeof y === 'number')
            ? x - y                                                            // numbers: 2 before 10
            : String(x).localeCompare(String(y), 'en', { sensitivity: 'base' }); // text: A before B

        return direction === 'asc' ? result : -result;
    });

    return sorted;
}