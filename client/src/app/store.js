import { configureStore } from '@reduxjs/toolkit';
import auth from '../features/auth/authSlice';
import ui from '../features/ui/uiSlice';
import products from '../features/products/productsSlice';
import cart from '../features/cart/cartSlice';
import wishlist from '../features/wishlist/wishlistSlice';
import orders from '../features/orders/ordersSlice';
import assistant from '../features/assistant/assistantSlice';

export const store = configureStore({ reducer: { auth, ui, products, cart, wishlist, orders, assistant } });

// persist cart + wishlist + theme
store.subscribe(() => {
  const s = store.getState();
  try {
    localStorage.setItem('velora_cart', JSON.stringify(s.cart.items));
    localStorage.setItem('velora_wishlist', JSON.stringify(s.wishlist.items));
    localStorage.setItem('velora_theme', s.ui.theme);
  } catch { /* storage unavailable */ }
  document.documentElement.classList.toggle('dark', s.ui.theme === 'dark');
});
