import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/asyncHandler.js';

const read = (req) => jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET);

export default function auth(req, _res, next) {
  try { const p = read(req); req.userId = p.id; req.role = p.role; next(); }
  catch { next(new HttpError(401, 'Please login to continue')); }
}
export const optionalAuth = (req, _res, next) => { try { const p = read(req); req.userId = p.id; req.role = p.role; } catch { /* guest */ } next(); };
export const adminOnly = (req, _res, next) => (req.role === 'admin' ? next() : next(new HttpError(403, 'Admins only')));
