import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { getToken } from './api';

// Only lets the admin in if they have a login token; otherwise -> login page
function RequireAdmin({ children }) {
    return getToken() ? children : <Navigate to="/admin/login" replace />;
}

// Which page to show for which address
export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}