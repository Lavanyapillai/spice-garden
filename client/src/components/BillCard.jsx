import { useRef } from 'react';
import { money } from '../utils/bill';
import { printBill } from '../utils/printBill';

const GSTIN = 'Not added yet';      // a real restaurant puts its own GSTIN here

// The GST bill shown after an order is placed (with a Print button)
export default function BillCard({ order, customer, onClose }) {
    const cardRef = useRef(null);
    const { code, bill, items, created_at } = order;
    const when = new Date(created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <div className="bill-card" ref={cardRef}>
            <div className="bill-head">
                <h3>🍕 Pizza Express</h3>
                <p className="muted">Tax Invoice · GSTIN: {GSTIN}</p>
            </div>
            <div className="bill-meta">
                <span>Bill no: <strong>{code}</strong></span>
                <span>{when}</span>
            </div>
            <p className="bill-to">{customer.customer_name} · {customer.phone}<br />{customer.address}</p>

            <table className="bill-table">
                <thead><tr><th>Dish</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
                <tbody>
                    {items.map(i => (
                        <tr key={i.id}><td>{i.name}</td><td>{i.quantity}</td><td>{money(i.price)}</td><td>{money(i.price * i.quantity)}</td></tr>
                    ))}
                </tbody>
            </table>

            <BillLines bill={bill} />

            <div className="bill-actions">
                <button className="btn" onClick={() => printBill(cardRef.current)}>🖨️ Print / Save as PDF</button>
                {onClose && <button className="btn btn-outline" onClick={onClose}>Close</button>}
            </div>
            <p className="muted bill-foot">Thank you for ordering! Track your order below with your phone number.</p>
        </div>
    );
}

// Subtotal, CGST, SGST, delivery, round off, total — used in the cart AND the bill
export function BillLines({ bill }) {
    return (
        <div className="bill-lines">
            <div><span>Food subtotal</span><span>{money(bill.subtotal)}</span></div>
            <div><span>CGST 2.5%</span><span>{money(bill.cgst)}</span></div>
            <div><span>SGST 2.5%</span><span>{money(bill.sgst)}</span></div>
            <div><span>Delivery fee</span><span>{bill.delivery_fee ? money(bill.delivery_fee) : 'FREE'}</span></div>
            {bill.round_off !== 0 && <div className="muted"><span>Round off</span><span>{bill.round_off > 0 ? '+' : ''}{bill.round_off.toFixed(2)}</span></div>}
            <div className="bill-total"><span>Total</span><span>₹{bill.total}</span></div>
        </div>
    );
}
