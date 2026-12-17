import { createSlice } from '@reduxjs/toolkit';

const load = () => { try { return JSON.parse(localStorage.getItem('velora_wishlist')) || []; } catch { return []; } };
const slice = createSlice({
  name: 'wishlist',
  initialState: { items: load() },
  reducers: {
    toggleWish: (s, a) => {
      const p = a.payload;
      s.items = s.items.some((x) => x._id === p._id) ? s.items.filter((x) => x._id !== p._id)
        : [...s.items, { _id: p._id, slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, images: p.images, colors: p.colors, category: p.category, rating: p.rating, stock: p.stock, sizes: p.sizes }];
    },
  },
});
export const { toggleWish } = slice.actions;
export default slice.reducer;
