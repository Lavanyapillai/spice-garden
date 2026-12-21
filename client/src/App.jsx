import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import { getToken } from './api';

// Admin pages are loaded ONLY when someone opens /admin.
// Customers visiting the website never download the admin code.
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// Only lets the admin in if they have a login token; otherwise -> login page
function RequireAdmin({ children }) {
    return getToken() ? children : <Navigate to="/admin/login" replace />;
}

// Which page to show for which address
export default function App() {
    return (
        <Suspense fallback={<p className="center" style={{ padding: 40 }}>Loading...</p>}>
            <Routes>
                {/* Customer website */}
                <Route path="/" element={<Home />} />

                {/* Admin panel (separate pages, not linked from the website) */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}