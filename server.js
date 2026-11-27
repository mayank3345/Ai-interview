import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './src/routes/auth.js';
import analysisRoutes from './src/routes/analyses.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { analysisRateLimit, authRateLimit } from './src/middleware/rateLimiters.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET to a random value at least 32 characters long.');
}

const app = express();
app.disable('x-powered-by');
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRateLimit, authRoutes);
app.use('/api/analyses', analysisRateLimit, analysisRoutes);
app.use(errorHandler);

const port = Number(process.env.PORT) || 3001;
app.listen(port, '0.0.0.0', () => console.log(`API listening on port ${port}`));
