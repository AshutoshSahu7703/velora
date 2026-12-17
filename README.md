# Velora - Premium menswear store with an AI stylist (MERN + Gemini)

A full e-commerce store (catalogue, filters, cart, checkout, orders, admin panel) with three AI features:

1. **AI Stylist (tool calling):** chat in English/Hinglish ("₹2000 ke andar black oversized shirt dikhao"). Gemini decides when to call `search_products`, `get_product` or `add_to_cart`; the server runs them on MongoDB and the app shows real product cards and updates the cart.
2. **Semantic search:** products are embedded (Gemini embeddings). Filters (price, colour, size) run in MongoDB first, then results are ranked by cosine similarity. Falls back to keyword search if AI is unavailable.
3. **Admin AI copywriter + "You may also like":** generate descriptions/tags for a new product, and similar-product recommendations from embeddings.

**Stack:** React 18, Redux Toolkit, React Router 6, Tailwind v4, Vite | Node, Express, MongoDB (Mongoose), JWT, Razorpay (optional), Gemini API. Light/dark mode, fully responsive.

**Premium UI layer:** Three.js (custom GLSL shader fabric in the hero, reacts to the pointer, lazy loaded), GSAP + ScrollTrigger (hero text reveal, scroll parallax, marquee, counters, section reveals), Framer Motion (route transitions, spring cart drawer, AI panel, scroll-reveal product cards). All respect `prefers-reduced-motion`.

## Run locally
```
cd server
cp .env.example .env      # MONGO_URI, JWT_SECRET, GEMINI_API_KEY bharo
npm install
npm run seed              # 35 products + demo users (embeddings bhi banta hai)
npm run dev
```
Naye terminal me:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

**Demo logins (seed ke baad):** admin `admin@velora.com` / `Admin@123`, customer `demo@velora.com` / `Demo@123`.
Agar `querySrv ECONNREFUSED` aaye to server/.env me `USE_GOOGLE_DNS=true` karo.

## Product photos
Seed 50 products banata hai (5 categories x 10). Photos ke 3 tareeke (is order me use hote hain):
1. **Apni photos (sabse pakka):** `client/public/products/T-Shirts`, `Shirts`, `Hoodies`, `Pants`, `Jackets` folders me har me 10 photos (jpg/png/webp) daalo. Photos pexels.com ya unsplash.com se Download button se utaar sakte ho (free licence). File ka naam colour ke saath rakho (`black-1.jpg`, `olive-hoodie.jpg`) to colour apne aap set hota hai, warna admin panel se badal lena. Phir `npm run seed`. Ye photos Vercel par client ke saath deploy hoti hain.
2. **Pexels API key** (`PEXELS_API_KEY`): abhi naye keys paused hain.
3. **Unsplash key** (`UNSPLASH_ACCESS_KEY`, unsplash.com/developers).
Kuch na ho to generated illustrations use hote hain. Seed dobara chalane se products reset hote hain (orders/users nahi). Photos ka credit Pexels/Unsplash (footer me likha hai).

## Razorpay (optional)
Razorpay dashboard se **Test mode** keys lo, `RAZORPAY_KEY_ID` aur `RAZORPAY_KEY_SECRET` server/.env me daalo. Checkout me "Pay online" option aa jayega. Test card/UPI Razorpay docs me milta hai. Keys khali ho to sirf Cash on Delivery chalta hai.

## Deploy
- Server: Render, Root Directory `server`, Build `npm install`, Start `npm start`. Env vars + `CLIENT_URL` (Vercel link, end me `/` nahi). Seed ek baar local se chala lo (same MONGO_URI) ya Render shell se `npm run seed`.
- Client: Vercel, Root Directory `client`, env `VITE_API_URL=https://<api>.onrender.com/api` (Config type, Sensitive nahi). `vercel.json` included. Env badalne ke baad Redeploy.
- Atlas Network Access: `0.0.0.0/0`.

## How it works (interview ke liye)
- **Tool calling loop:** server Gemini ko tools ki list deta hai. Model `functionCall` bheje to server tool chalata hai (MongoDB query), result `functionResponse` me wapas deta hai, aur model final jawab likhta hai (max 5 rounds). `add_to_cart` server par cart nahi badalta, ek `action` return karta hai jise frontend Redux me apply karta hai.
- **Prices server par decide hote hain:** order create karte waqt client ka price nahi, DB ka price use hota hai; stock check hota hai.
- **Razorpay:** server order banata hai, client checkout kholta hai, payment ke baad server HMAC-SHA256 signature verify karke `paid` mark karta hai.
- **Redux:** auth, cart (localStorage), wishlist (localStorage), products, orders, assistant, ui. Admin routes role se protected (JWT me role).
- **Limitations:** stock order place hote hi ghat jata hai (unpaid online orders ka stock hold rehta hai), reviews/returns nahi hain, placeholder images.

## Resume bullets
- Built Velora, a full-stack e-commerce app (React, Redux Toolkit, Node, MongoDB) with cart, Razorpay payments, order tracking and an admin dashboard.
- Implemented an AI shopping assistant using Gemini function calling that queries the product database, recommends items and adds them to the cart from natural language (English/Hinglish).
- Added embedding-based semantic search and similar-product recommendations on top of MongoDB filters.
