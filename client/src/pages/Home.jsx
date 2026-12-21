import Header from '../components/Header';
import Menu from '../components/Menu';
import BookingForm from '../components/BookingForm';
import BookingStatus from '../components/BookingStatus';
import Footer from '../components/Footer';

// The customer website (address: /)
export default function Home() {
    return (
        <>
            <Header />
            <main>
                <Menu />
                <BookingForm />
                <BookingStatus />
            </main>
            <Footer />
        </>
    );
}