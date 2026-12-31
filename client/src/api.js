// =====================================================
// src/api.js — every call from React to the Node API
// =====================================================
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';
const TOKEN_KEY = 'sg_admin_token';

// Sends a request and returns the JSON reply (plus the status code)
async function request(path, options = {}) {
    const response = await fetch(API_URL + path, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await response.json();
    return { status: response.status, ...data };
}

// ---------- Customer ----------
export const getMenu = () => request('/menu');

export const createBooking = (booking) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(booking) });

export const getBookingStatus = (code, phone) =>
    request('/bookings/status?' + new URLSearchParams({ code, phone }));

// ---------- Admin token (kept in the browser after login) ----------
export const getToken   = () => localStorage.getItem(TOKEN_KEY);
export const saveToken  = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Same as request(), but sends the token so the API knows we are admin
function adminRequest(path, options = {}) {
    return request(path, { ...options, headers: { Authorization: `Bearer ${getToken()}` } });
}

// ---------- Admin ----------
export const adminLogin = (username, password) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });

export const getOverview = () => adminRequest('/admin/overview');

export const updateBookingStatus = (id, status) =>
    adminRequest(`/admin/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const deleteBooking = (id) =>
    adminRequest(`/admin/bookings/${id}`, { method: 'DELETE' });
// ---------- Admin: menu management ----------
export const getAdminMenu = () => adminRequest('/admin/menu');

export const addDish = (dish) =>
    adminRequest('/admin/menu', { method: 'POST', body: JSON.stringify(dish) });

export const editDish = (id, dish) =>
    adminRequest(`/admin/menu/${id}`, { method: 'PUT', body: JSON.stringify(dish) });

export const setDishVisibility = (id, isAvailable) =>
    adminRequest(`/admin/menu/${id}/visibility`, { method: 'PATCH', body: JSON.stringify({ is_available: isAvailable }) });

export const deleteDish = (id) =>
    adminRequest(`/admin/menu/${id}`, { method: 'DELETE' });

// Time slots for one date, with seats left
export const getSlots = (date) => request('/bookings/slots?' + new URLSearchParams({ date }));

// All bookings for one phone number
export const getMyBookings = (phone) => request('/bookings/my?' + new URLSearchParams({ phone }));

// ---------- Food orders ----------
export const placeOrder = (order) =>
    request('/orders', { method: 'POST', body: JSON.stringify(order) });

export const trackOrders = (phone) => request('/orders/track?' + new URLSearchParams({ phone }));

// Admin
export const getAdminOrders = () => adminRequest('/admin/orders');

export const updateOrderStatus = (id, status) =>
    adminRequest(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

// Live status of ONE order
export const getOrderStatus = (code, phone) =>
    request(`/orders/track/${encodeURIComponent(code)}?` + new URLSearchParams({ phone }));

// ---------- Admin: deleted items (soft delete) ----------
export const getTrash = () => adminRequest('/admin/trash');

export const restoreDish = (id) =>
    adminRequest(`/admin/trash/dishes/${id}/restore`, { method: 'PATCH' });

export const restoreBooking = (id) =>
    adminRequest(`/admin/trash/bookings/${id}/restore`, { method: 'PATCH' });
export const getSalesStats = () => adminRequest('/admin/stats');
export const getHours = () => fetch(`${API_URL}/hours`).then(r => r.json());
export const saveHours = (hours) => adminRequest('/admin/hours', { method: 'PUT', body: JSON.stringify({ hours }) });
