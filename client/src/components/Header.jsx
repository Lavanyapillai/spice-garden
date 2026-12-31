import OpenBadge from "./OpenBadge";
// Navbar, moving offer banner and the big welcome section
export default function Header({ cartCount = 0 }) {
    return (
        <>
            <nav className="navbar">
                <a href="#home" className="logo">🍕 Pizza Express</a>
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
                    <span>🍕 Free delivery on orders above ₹499</span>
                    <span>🔥 Fresh pizzas, baked to order</span>
                    <span>🍝 Pasta, risotto and desserts made in-house</span>
                    <span>📅 Book a table in under a minute</span>
                </div>
            </div>

            <header id="home" className="hero">
                <div>
                    <h1>Pizza, pasta &amp; more.</h1>
                    <p>Hot pizzas, fresh pasta and Italian desserts, delivered to your door.</p>
                    <div className="hero-actions">
                        <a href="#menu" className="btn">Order Now</a>
                        <a href="#book" className="btn btn-light">Book a Table</a>
                    </div>
                </div>
                <OpenBadge />
            </header>
        </>
    );
}
