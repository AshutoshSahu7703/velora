import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import auth, { adminOnly, optionalAuth } from '../middleware/auth.js';
import * as a from '../controllers/auth.js';
import * as p from '../controllers/product.js';
import * as o from '../controllers/order.js';
import * as ai from '../controllers/ai.js';
import { image } from '../controllers/img.js';

const r = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, message: { message: 'Too many attempts, try later' } });
const aiLimit = rateLimit({ windowMs: 60 * 1000, limit: 15, message: { message: 'Slow down, too many AI requests per minute' } });

r.get('/config', o.config);
r.get('/img/:type/:hex.svg', image);

r.post('/auth/register', authLimit, a.register);
r.post('/auth/login', authLimit, a.login);
r.get('/auth/me', auth, a.me);

r.get('/products', p.list);
r.get('/products/search', aiLimit, p.smart);
r.get('/products/slug/:slug', p.get);
r.get('/products/:id/similar', p.similar);
r.post('/products', auth, adminOnly, p.create);
r.put('/products/:id', auth, adminOnly, p.update);
r.delete('/products/:id', auth, adminOnly, p.remove);

r.post('/ai/chat', aiLimit, optionalAuth, ai.chat);
r.post('/ai/describe', aiLimit, auth, adminOnly, ai.describe);

r.post('/orders', auth, o.create);
r.get('/orders/mine', auth, o.mine);
r.get('/orders/admin/all', auth, adminOnly, o.adminAll);
r.get('/orders/admin/stats', auth, adminOnly, o.stats);
r.get('/orders/:id', auth, o.get);
r.post('/orders/:id/verify', auth, o.verifyPayment);
r.patch('/orders/:id/status', auth, adminOnly, o.setStatus);
export default r;
