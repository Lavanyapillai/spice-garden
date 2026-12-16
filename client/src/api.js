// =====================================================
// src/api.js — every call from React to the Node API
// =====================================================
const API_URL = 'http://localhost:5050/api';

// Sends a request and returns the JSON reply (plus the status code)
async function request(path, options = {}) {
    const response = await fetch(API_URL + path, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    const data = await response.json();
    return { status: response.status, ...data };
}

export const getMenu = () => request('/menu');

export const createBooking = (booking) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(booking) });

export const getBookingStatus = (code, phone) =>
    request('/bookings/status?' + new URLSearchParams({ code, phone }));