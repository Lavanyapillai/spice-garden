import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdminOrders } from '../api';
import { askNotificationPermission, showBrowserNotification } from '../utils/notify';

const CHECK_EVERY = 15000;   // look for new orders every 15 seconds

// A short "ding-ding" made by the browser itself (no sound file needed)
function playDing(ctx) {
    const now = ctx.currentTime;
    [880, 1320].forEach((freq, i) => {
        const start = now + i * 0.18;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
    });
}

// Watches for NEW food orders AND new table bookings on every admin tab:
// sound + browser notification + flashing tab title
// bookings = the bookings list from the dashboard (it refreshes every 15 seconds)
export default function useNewOrderAlert(onLogout, bookings) {
    const [newOrders, setNewOrders] = useState([]);      // ARRAY of new order codes the admin hasn't looked at
    const [newBookings, setNewBookings] = useState([]);  // ARRAY of new booking codes
    const [soundOn, setSoundOn] = useState(false);
    const seen = useRef(null);                           // SET of order ids we already know (null = first check)
    const seenBookings = useRef(null);                   // SET of booking ids we already know
    const audio = useRef(null);
    const baseTitle = useRef(document.title);

    const check = useCallback(async () => {
        try {
            const res = await getAdminOrders();
            if (res.status === 401) return onLogout();
            if (!res.success) return;

            // First check: remember the existing orders, don't alert for them
            if (seen.current === null) {
                seen.current = new Set(res.orders.map(o => o.id));
                return;
            }
            const fresh = res.orders.filter(o => !seen.current.has(o.id));
            if (fresh.length === 0) return;

            fresh.forEach(o => seen.current.add(o.id));
            const codes = fresh.map(o => o.code);
            setNewOrders(list => [...list, ...codes]);
            if (audio.current) playDing(audio.current);
            showBrowserNotification('Pizza Express · New order 🔔', `${codes.join(', ')} just came in`);
        } catch { /* server asleep or offline — try again next time */ }
    }, [onLogout]);

    // Check now, then every 15 seconds
    useEffect(() => {
        check();
        const timer = setInterval(check, CHECK_EVERY);
        return () => clearInterval(timer);
    }, [check]);

    // New table bookings: compare the latest bookings list with the ids we already know
    useEffect(() => {
        if (!bookings) return;
        if (seenBookings.current === null) {                // first load: no alert for old bookings
            seenBookings.current = new Set(bookings.map(b => b.id));
            return;
        }
        const fresh = bookings.filter(b => !seenBookings.current.has(b.id));
        if (fresh.length === 0) return;

        fresh.forEach(b => seenBookings.current.add(b.id));
        const codes = fresh.map(b => b.code);
        setNewBookings(list => [...list, ...codes]);
        if (audio.current) playDing(audio.current);
        showBrowserNotification('Pizza Express · New table booking 📅', `${codes.join(', ')} just booked a table`);
    }, [bookings]);

    // Flash the browser tab title while there is anything new
    const totalNew = newOrders.length + newBookings.length;
    useEffect(() => {
        if (totalNew === 0) return;
        let on = false;
        const timer = setInterval(() => {
            on = !on;
            document.title = on ? `🔔 (${totalNew}) New!` : baseTitle.current;
        }, 1000);
        return () => { clearInterval(timer); document.title = baseTitle.current; };
    }, [totalNew]);

    // Browsers only allow sound after a click, so the admin turns it on once
    function enableSound() {
        if (!audio.current) audio.current = new (window.AudioContext || window.webkitAudioContext)();
        audio.current.resume();
        playDing(audio.current);          // test ding
        setSoundOn(true);
        askNotificationPermission();
    }

    const clearNew = () => setNewOrders([]);
    const clearNewBookings = () => setNewBookings([]);

    return { newOrders, newBookings, clearNew, clearNewBookings, soundOn, enableSound };
}
