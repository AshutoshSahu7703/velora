import { createSlice } from '@reduxjs/toolkit';

const initialTheme = () => {
  try { return localStorage.getItem('velora_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  catch { return 'light'; }
};

const slice = createSlice({
  name: 'ui',
  initialState: { theme: initialTheme(), menuOpen: false, cartOpen: false, assistantOpen: false, pendingPrompt: null },
  reducers: {
    toggleTheme: (s) => { s.theme = s.theme === 'dark' ? 'light' : 'dark'; },
    setMenu: (s, a) => { s.menuOpen = a.payload; },
    setCart: (s, a) => { s.cartOpen = a.payload; },
    setAssistant: (s, a) => { s.assistantOpen = a.payload; },
    askAssistant: (s, a) => { s.pendingPrompt = a.payload; s.assistantOpen = true; },
    clearPrompt: (s) => { s.pendingPrompt = null; },
  },
});
export const { toggleTheme, setMenu, setCart, setAssistant, askAssistant, clearPrompt } = slice.actions;
export default slice.reducer;
