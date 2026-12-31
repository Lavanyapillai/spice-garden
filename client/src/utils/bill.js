// =====================================================
// client/src/utils/bill.js — same rules as the server, ONLY to preview the bill
// (the server works out the real bill when the order is placed)
// =====================================================
export const GST_RATE = 5;
export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 499;

const round2 = (n) => Math.round(n * 100) / 100;

export function makeBill(subtotal) {
    const gst = round2(subtotal * GST_RATE / 100);
    const cgst = round2(gst / 2);
    const sgst = round2(gst - cgst);
    const delivery_fee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    const total = Math.round(subtotal + gst + delivery_fee);
    const round_off = round2(total - (subtotal + gst + delivery_fee));
    return { subtotal: round2(subtotal), cgst, sgst, gst, delivery_fee, round_off, total };
}

// 14.5 → "₹14.50"
export const money = (n) => '₹' + Number(n || 0).toFixed(2);
