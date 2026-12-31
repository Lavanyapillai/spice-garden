import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { adminLogin, getToken, saveToken } from '../api';

// Admin login page (address: /admin/login)
export default function AdminLogin() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Already logged in? Go straight to the dashboard
    if (getToken()) return <Navigate to="/admin" replace />;

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await adminLogin(username.trim(), password);
            if (res.success) {
                saveToken(res.data.token);           // keep the token in the browser
                navigate('/admin');
            } else {
                setError(res.message);
            }
        } catch {
            setError('Could not reach the server. Is the Node API running?');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="admin-login-page">
            <form className="admin-login-card" onSubmit={handleSubmit}>
                <h1>Pizza Express <span>Admin</span></h1>
                <p className="subtitle">Log in to manage bookings and see all the data.</p>

                <label className="field">
                    <span>Username</span>
                    <input value={username} onChange={e => setUsername(e.target.value)}
                           autoComplete="username" required autoFocus />
                </label>
                <label className="field">
                    <span>Password</span>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                           autoComplete="current-password" required />
                </label>

                {error && <p className="message error">{error}</p>}

                <button className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
                <Link to="/" className="back-link">← Back to website</Link>
            </form>
        </div>
    );
}