import { useState } from 'react';
import { placeOrder } from '../api';
import { makeBill, FREE_DELIVERY_ABOVE } from '../utils/bill';
import BillCard, { BillLines } from './BillCard';

const EMPTY = { customer_name: '', phone: '', address: '', note: '' };

// The cart (list + total) and the checkout form
export default function CartCheckout({ cart }) {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState(null);    // { type, text }
    const [placing, setPlacing] = useState(false);
    const [placed, setPlaced] = useState(null);      // { order, customer } → shows the GST bill

    const bill = makeBill(cart.total);               // preview only; the server makes the real bill
    const toFree = FREE_DELIVERY_ABOVE - cart.total;

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setPlacing(true);
        setErrors({});
        setMessage(null);
        setPlaced(null);
        try {
            const items = cart.items.map(i => ({ id: i.id, quantity: i.quantity }));   // only ids + quantities
            const res = await placeOrder({ ...form, items });
            if (res.success) {
                setMessage({ type: 'success', text: `Order placed! Your order code is ${res.data.code}. Total: ₹${res.data.total}. Track it below with your phone number.` });
                setPlaced({ order: res.data, customer: form });
                cart.clear();
                setForm(EMPTY);
                localStorage.setItem('sg_track_phone', form.phone.trim());                            // remember for tracking
                window.dispatchEvent(new CustomEvent('sg-order-placed', { detail: form.phone.trim() })); // start live tracking
            } else {
                setErrors(res.errors || {});
                setMessage({ type: 'error', text: res.message });
            }
        } catch {
            setMessage({ type: 'error', text: 'Could not reach the server. Is the Node API running?' });
        } finally {
            setPlacing(false);
        }
    }

    return (
        <section id="order" className="section section-alt">
            <h2 className="section-title">Your Order</h2>
            <p className="center subtitle">Add dishes from the menu, then place your order for delivery.</p>

            {message && <p className={`message ${message.type} center-msg`}>{message.text}</p>}
            {placed && <BillCard order={placed.order} customer={placed.customer} onClose={() => setPlaced(null)} />}

            {cart.items.length === 0 ? (
                !message && !placed && <p className="center muted">Your cart is empty. <a href="#menu">Browse the menu</a></p>
            ) : (
                <div className="checkout">
                    <div className="cart-box">
                        {cart.items.map(i => (
                            <div key={i.id} className="cart-row">
                                <span className="cart-name">{i.name}</span>
                                <div className="qty">
                                    <button onClick={() => cart.setQty(i.id, i.quantity - 1)}>−</button>
                                    <span>{i.quantity}</span>
                                    <button onClick={() => cart.setQty(i.id, i.quantity + 1)}>+</button>
                                </div>
                                <span className="price">₹{i.price * i.quantity}</span>
                            </div>
                        ))}
                        <BillLines bill={bill} />
                        {toFree > 0 && <p className="free-hint">Add ₹{toFree} more for FREE delivery 🛵</p>}
                        {errors.items && <small className="error-text">{errors.items}</small>}
                    </div>

                    <form className="checkout-form" onSubmit={submit}>
                        <Input label="Your name" name="customer_name" value={form.customer_name} onChange={change} error={errors.customer_name} />
                        <Input label="Phone number" name="phone" type="tel" maxLength={10} value={form.phone} onChange={change} error={errors.phone} />
                        <Input label="Delivery address" name="address" value={form.address} onChange={change} error={errors.address} />
                        <Input label="Note for the kitchen (optional)" name="note" value={form.note} onChange={change} error={errors.note} required={false} />
                        <button className="btn" disabled={placing}>{placing ? 'Placing order...' : `Place order · ₹${bill.total}`}</button>
                    </form>
                </div>
            )}
        </section>
    );
}

// One labelled input box with its error message
function Input({ label, error, required = true, ...props }) {
    return (
        <label className="field">
            <span>{label}</span>
            <input {...props} required={required} className={error ? 'has-error' : ''} />
            {error && <small className="error-text">{error}</small>}
        </label>
    );
}
