import OpenBadge from "./OpenBadge";
// Navbar, moving offer banner and the big welcome section
export default function Header({ cartCount = 0 }) {
    return (
        <>
            <nav className="navbar">
                <a href="#home" className="logo">Spice Garden</a>
                <ul className="nav-links">
                    <li><a href="#home">Home</a></li>
                    <li><a href="#menu">Menu</a></li>
                    <li><a href="#order">🛒 Cart{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</a></li>
                    <li><a href="#track">Track Order</a></li>
                    <li><a href="#book">Book a Table</a></li>
                    <li><a href="#status">My Booking</a></li>
                </ul>
            </nav>

            <div className="offer-banner">
                <div className="offer-track">
                    <span>🎉 10% OFF when you pre-book a table</span>
                    <span>🛵 Order online, delivered hot</span>
                    <span>📅 Book online in under a minute</span>
                </div>
            </div>

            <header id="home" className="hero">
                <div>
                    <h1>Welcome to Spice Garden</h1>
                    <p>Fresh food, warm service and a table waiting for you.</p>
                    <div className="hero-actions">
                        <a href="#menu" className="btn">Order Food</a>
                        <a href="#book" className="btn btn-light">Book a Table</a>
                    </div>
                </div>
                <OpenBadge />
            </header>
        </>
    );
}
