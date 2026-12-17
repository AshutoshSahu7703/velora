import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../../lib/api';
import { addItem } from '../cart/cartSlice';

let n = 0;
const slice = createSlice({
  name: 'assistant',
  initialState: { messages: [], loading: false },
  reducers: {
    addUser: (s, a) => { s.messages.push({ id: ++n, role: 'user', content: a.payload }); s.loading = true; },
    addBot: (s, a) => { s.messages.push({ id: ++n, role: 'assistant', ...a.payload }); s.loading = false; },
    resetChat: (s) => { s.messages = []; s.loading = false; },
  },
});

export const sendAssistant = createAsyncThunk('assistant/send', async (text, { dispatch, getState }) => {
  dispatch(slice.actions.addUser(text));
  const history = getState().assistant.messages.map((m) => ({ role: m.role, content: m.content }));
  try {
    const { data } = await api.post('/ai/chat', { messages: history });
    for (const a of data.actions || []) if (a.type === 'add_to_cart') dispatch(addItem(a.item));
    dispatch(slice.actions.addBot({ content: data.reply, products: data.products, actions: data.actions }));
  } catch (e) { dispatch(slice.actions.addBot({ content: errMsg(e), error: true })); }
});
export const { resetChat } = slice.actions;
export default slice.reducer;
