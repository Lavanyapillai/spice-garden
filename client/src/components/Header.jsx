import { Link } from 'react-router-dom';

// Navbar, moving offer banner and the big welcome section
export default function Header() {
    return (
        <>
            <nav className="navbar">
                <a href="#home" className="logo">Spice Garden</a>
                <ul className="nav-links">
                    <li><a href="#home">Home</a></li>
                    <li><a href="#menu">Menu</a></li>
                    <li><a href="#book">Book a Table</a></li>
                    <li><a href="#status">My Booking</a></li>
                    <li><Link to="/admin" className="nav-admin">Admin</Link></li>
                </ul>
            </nav>

            <div className="offer-banner">
                <div className="offer-track">
                    <span>🎉 10% OFF when you pre-book a table</span>
                    <span>🍽️ Fresh food, made daily</span>
                    <span>📅 Book online in under a minute</span>
                </div>
            </div>

            <header id="home" className="hero">
                <div>
                    <h1>Welcome to Spice Garden</h1>
                    <p>Fresh food, warm service and a table waiting for you.</p>
                    <a href="#book" className="btn">Book a Table</a>
                </div>
            </header>
        </>
    );
}