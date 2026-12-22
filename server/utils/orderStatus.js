// =====================================================
// server/utils/orderStatus.js — the steps an order goes through
// =====================================================

// ARRAY in order: an order can only move ONE step forward at a time
const ORDER_STEPS = ['placed', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

// Cancelling is only allowed before the kitchen starts cooking
const CAN_CANCEL = ['placed', 'accepted'];

// Is this change allowed? e.g. placed → accepted = yes, placed → delivered = no
function canMoveTo(current, next) {
    if (next === 'cancelled') return CAN_CANCEL.includes(current);
    const from = ORDER_STEPS.indexOf(current);
    const to = ORDER_STEPS.indexOf(next);
    return from !== -1 && to === from + 1;
}

// 7 → "OD-0007"
const makeOrderCode = (id) => 'OD-' + String(id).padStart(4, '0');

module.exports = { ORDER_STEPS, canMoveTo, makeOrderCode };
