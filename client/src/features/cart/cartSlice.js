import { createSlice } from '@reduxjs/toolkit';

const load = () => { try { return JSON.parse(localStorage.getItem('velora_cart')) || []; } catch { return []; } };
const keyOf = (i) => `${i.productId}-${i.size}-${i.color}`;

const slice = createSlice({
  name: 'cart',
  initialState: { items: load() },
  reducers: {
    addItem: (s, a) => {
      const it = { ...a.payload, key: keyOf(a.payload) };
      const cap = Math.min(10, it.stock || 10);
      const ex = s.items.find((x) => x.key === it.key);
      if (ex) ex.qty = Math.min(cap, ex.qty + (it.qty || 1)); else s.items.push({ ...it, qty: Math.min(cap, it.qty || 1) });
    },
    setQty: (s, a) => { const it = s.items.find((x) => x.key === a.payload.key); if (it) it.qty = Math.max(1, Math.min(10, it.stock || 10, a.payload.qty)); },
    removeItem: (s, a) => { s.items = s.items.filter((x) => x.key !== a.payload); },
    clearCart: (s) => { s.items = []; },
  },
});
export const { addItem, setQty, removeItem, clearCart } = slice.actions;
export const selectCount = (st) => st.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (st) => st.cart.items.reduce((n, i) => n + i.qty * i.price, 0);
export default slice.reducer;
