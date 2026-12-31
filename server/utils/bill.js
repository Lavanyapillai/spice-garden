// =====================================================
// server/utils/bill.js — GST + delivery fee (the server decides, never the browser)
// =====================================================
const GST_RATE = 5;                 // restaurants in India: 5% GST (2.5% CGST + 2.5% SGST)
const DELIVERY_FEE = 40;            // ₹40 delivery
const FREE_DELIVERY_ABOVE = 499;    // free delivery when food total is ₹499 or more

const round2 = (n) => Math.round(n * 100) / 100;

// subtotal = food total → { subtotal, cgst, sgst, gst, delivery_fee, round_off, total }
function makeBill(subtotal) {
    const gst = round2(subtotal * GST_RATE / 100);
    const cgst = round2(gst / 2);
    const sgst = round2(gst - cgst);
    const delivery_fee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    const total = Math.round(subtotal + gst + delivery_fee);   // round the final bill to whole rupees
    const round_off = round2(total - (subtotal + gst + delivery_fee));
    return { subtotal: round2(subtotal), cgst, sgst, gst, delivery_fee, round_off, total };
}

module.exports = { makeBill, GST_RATE, DELIVERY_FEE, FREE_DELIVERY_ABOVE };
