import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../../lib/api';

export const fetchProducts = createAsyncThunk('products/list', async (params = {}, { rejectWithValue }) => {
  try {
    const { smart, ...rest } = params;
    const url = smart === '1' && rest.q ? '/products/search' : '/products';
    return (await api.get(url, { params: rest })).data;
  } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const fetchHome = createAsyncThunk('products/home', async () => {
  const [f, n, all] = await Promise.all([api.get('/products', { params: { featured: 1, limit: 8 } }), api.get('/products', { params: { sort: 'newest', limit: 8 } }), api.get('/products', { params: { sort: 'popular', limit: 48 } })]);
  const byCat = {};
  for (const p of all.data.products) if (!byCat[p.category]) byCat[p.category] = p;
  return { featured: f.data.products, newest: n.data.products, byCat };
});
export const fetchProduct = createAsyncThunk('products/one', async (slug, { rejectWithValue }) => {
  try { return (await api.get(`/products/slug/${slug}`)).data.product; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const fetchSimilar = createAsyncThunk('products/similar', async (id) => (await api.get(`/products/${id}/similar`)).data.products);
export const saveProduct = createAsyncThunk('products/save', async ({ id, data }, { rejectWithValue }) => {
  try { return (id ? await api.put(`/products/${id}`, data) : await api.post('/products', data)).data.product; } catch (e) { return rejectWithValue(errMsg(e)); }
});
export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try { await api.delete(`/products/${id}`); return id; } catch (e) { return rejectWithValue(errMsg(e)); }
});

const slice = createSlice({
  name: 'products',
  initialState: { items: [], total: 0, page: 1, pages: 1, loading: false, error: null, home: { featured: [], newest: [], byCat: {} }, homeLoading: true, current: null, currentLoading: false, currentError: null, similar: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; Object.assign(s, { items: a.payload.products, total: a.payload.total, page: a.payload.page, pages: a.payload.pages }); })
      .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchHome.fulfilled, (s, a) => { s.home = a.payload; s.homeLoading = false; })
      .addCase(fetchHome.rejected, (s) => { s.homeLoading = false; })
      .addCase(fetchProduct.pending, (s) => { s.currentLoading = true; s.currentError = null; s.similar = []; })
      .addCase(fetchProduct.fulfilled, (s, a) => { s.currentLoading = false; s.current = a.payload; })
      .addCase(fetchProduct.rejected, (s, a) => { s.currentLoading = false; s.currentError = a.payload; })
      .addCase(fetchSimilar.fulfilled, (s, a) => { s.similar = a.payload; })
      .addCase(deleteProduct.fulfilled, (s, a) => { s.items = s.items.filter((p) => p._id !== a.payload); });
  },
});
export default slice.reducer;
