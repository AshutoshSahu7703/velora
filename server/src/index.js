import 'dotenv/config';
import dns from 'dns';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';

if (process.env.USE_GOOGLE_DNS === 'true') dns.setServers(['8.8.8.8', '1.1.1.1']);

const cors = require("cors"); // ESM: import cors from "cors";

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://velora-project-ten.vercel.app", // end mein / nahi
  ],
  credentials: true,
}));

const app = express();
// cross-origin resource policy relaxed so product images load on the Vercel domain
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_q, r) => r.json({ ok: true }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('API on :' + (process.env.PORT || 5000))))
  .catch((e) => { console.error(e); process.exit(1); });
