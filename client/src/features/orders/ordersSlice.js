import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../../lib/api';

const t = (name, fn) => createAsyncThunk(name, async (arg, { rejectWithValue }) => { try { return await fn(arg); } catch (e) { return rejectWithValue(errMsg(e)); } });

export const fetchConfig = t('orders/config', async () => (await api.get('/config')).data);
export const placeOrder = t('orders/place', async (body) => (await api.post('/orders', body)).data);
export const verifyPayment = t('orders/verify', async ({ id, ...body }) => (await api.post(`/orders/${id}/verify`, body)).data.order);
export const fetchMyOrders = t('orders/mine', async () => (await api.get('/orders/mine')).data.orders);
export const fetchOrder = t('orders/one', async (id) => (await api.get(`/orders/${id}`)).data.order);
export const fetchAdminOrders = t('orders/admin', async () => (await api.get('/orders/admin/all')).data.orders);
export const fetchStats = t('orders/stats', async () => (await api.get('/orders/admin/stats')).data);
export const setOrderStatus = t('orders/status', async ({ id, status }) => (await api.patch(`/orders/${id}/status`, { status })).data.order);

const slice = createSlice({
  name: 'orders',
  initialState: { config: { razorpayKey: null }, mine: [], mineLoading: false, current: null, currentLoading: false, currentError: null, placing: false, adminList: [], adminLoading: false, stats: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchConfig.fulfilled, (s, a) => { s.config = a.payload; })
      .addCase(placeOrder.pending, (s) => { s.placing = true; })
      .addCase(placeOrder.fulfilled, (s) => { s.placing = false; })
      .addCase(placeOrder.rejected, (s) => { s.placing = false; })
      .addCase(verifyPayment.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(fetchMyOrders.pending, (s) => { s.mineLoading = true; })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.mineLoading = false; s.mine = a.payload; })
      .addCase(fetchMyOrders.rejected, (s) => { s.mineLoading = false; })
      .addCase(fetchOrder.pending, (s) => { s.currentLoading = true; s.currentError = null; })
      .addCase(fetchOrder.fulfilled, (s, a) => { s.currentLoading = false; s.current = a.payload; })
      .addCase(fetchOrder.rejected, (s, a) => { s.currentLoading = false; s.currentError = a.payload; })
      .addCase(fetchAdminOrders.pending, (s) => { s.adminLoading = true; })
      .addCase(fetchAdminOrders.fulfilled, (s, a) => { s.adminLoading = false; s.adminList = a.payload; })
      .addCase(fetchAdminOrders.rejected, (s) => { s.adminLoading = false; })
      .addCase(fetchStats.fulfilled, (s, a) => { s.stats = a.payload; })
      .addCase(setOrderStatus.fulfilled, (s, a) => { s.adminList = s.adminList.map((o) => (o._id === a.payload._id ? { ...o, status: a.payload.status } : o)); });
  },
});
export default slice.reducer;
