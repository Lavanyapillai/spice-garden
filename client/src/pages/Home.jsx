import Header from '../components/Header';
import Menu from '../components/Menu';
import CartCheckout from '../components/CartCheckout';
import TrackOrder from '../components/TrackOrder';
import BookingForm from '../components/BookingForm';
import BookingStatus from '../components/BookingStatus';
import Footer from '../components/Footer';
import useCart from '../hooks/useCart';

// The customer website (address: /)
export default function Home() {
    const cart = useCart();      // one cart, shared by the menu, the header and the checkout

    return (
        <>
            <Header cartCount={cart.count} />
            <main>
                <Menu cart={cart} />
                <CartCheckout cart={cart} />
                <TrackOrder />
                <BookingForm />
                <BookingStatus />
            </main>
            <Footer />
            {cart.count > 0 && (
                <a href="#order" className="cart-float">🛒 {cart.count} · ₹{cart.total} · View order</a>
            )}
        </>
    );
}
