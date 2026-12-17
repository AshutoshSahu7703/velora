import { API_URL } from './api';

export const FREE_SHIP = 1999;
export const SHIP_FEE = 99;
export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
export const off = (p, mrp) => (mrp && mrp > p ? Math.round(((mrp - p) / mrp) * 100) : 0);

const ORIGIN = API_URL.startsWith('http') ? new URL(API_URL).origin : '';
export const imgUrl = (u) => (u && u.startsWith('/api/') ? ORIGIN + u : u);

export const CATEGORIES = ['T-Shirts', 'Shirts', 'Hoodies', 'Pants', 'Jackets'];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
export const COLOR_HEX = { Black: '#111111', White: '#f5f5f2', Olive: '#556b2f', Navy: '#1f2a44', Beige: '#d8c3a5', Grey: '#8a8d91', Maroon: '#6d1f2c', 'Sky Blue': '#8ec5e8', Mustard: '#d4a017', Charcoal: '#36393f', Brown: '#6b4a35', Sage: '#9caf88' };

export const loadRzp = () => new Promise((res) => {
  if (window.Razorpay) return res(true);
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => res(true); s.onerror = () => res(false); document.body.appendChild(s);
});
