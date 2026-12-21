// =====================================================
// server/utils/slots.js — the restaurant's time slots
// =====================================================
const MAX_GUESTS_PER_SLOT = 40;   // seats in the restaurant for one time slot

// Makes "HH:MM" times every 30 minutes, e.g. 12:00, 12:30 ... 15:00
function makeSlots(startHour, endHour) {
    const slots = [];
    for (let mins = startHour * 60; mins <= endHour * 60; mins += 30) {
        const h = String(Math.floor(mins / 60)).padStart(2, '0');
        const m = String(mins % 60).padStart(2, '0');
        slots.push(`${h}:${m}`);
    }
    return slots;
}

// ARRAY of every slot: lunch 12:00–15:00, dinner 19:00–22:30
const SLOTS = [...makeSlots(12, 15), ...makeSlots(19, 22.5)];

const isValidSlot = (time) => SLOTS.includes(time);

// "19:30" → "7:30 PM"
function slotLabel(time) {
    const [h, m] = time.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

// Current time in India as "HH:MM" (to hide slots that have already passed today)
function nowTimeInIndia() {
    return new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
    });
}

module.exports = { MAX_GUESTS_PER_SLOT, SLOTS, isValidSlot, slotLabel, nowTimeInIndia };
