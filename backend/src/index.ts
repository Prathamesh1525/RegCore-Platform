import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';

import liquidityRoutes from './routes/liquidityRoutes.js';
import lineageRoutes from './routes/lineageRoutes.js';
import rulesRoutes from './routes/rulesRoutes.js';
import blotterRoutes from './routes/blotterRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import drilldownRoutes from './routes/drilldownRoutes.js';

import { fetchECBLiveRates } from './services/liveDataIngestion.js';
import { rbacContext } from './middleware/authMiddleware.js';
import { QAAutonomousBot } from './services/qaAutonomousBot.js';

const app = express();
const PORT = process.env.PORT || 5001;

// Start continuous background QA bot
const qaBot = QAAutonomousBot.getInstance();
qaBot.startBot(60000); // Runs synthetic test suite every 60 seconds

// 1. Cybersecurity Hardening: Helmet Security Headers
app.use(helmet());

// Expose live bot monitoring endpoint
app.get('/api/v1/diagnostics/bot-logs', (req, res) => {
  res.json({ success: true, logs: qaBot.getLogs() });
});

// 2. Production CORS Setup (Allows Vercel Frontend + Localhost)
const allowedOrigins = [
  'https://reg-core-platform.vercel.app',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS strategy'));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// 3. Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests from this IP.' },
});

app.use(apiLimiter);
app.use(rbacContext);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: corsOptions,
});

// Attach Socket.io instance to Express App context for controllers
app.set('io', io);

// REST Endpoints (/api/v1)
app.use('/api/v1/liquidity', liquidityRoutes);
app.use('/api/v1/lineage', lineageRoutes);
app.use('/api/v1/rules', rulesRoutes);
app.use('/api/v1/blotter', blotterRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/drilldown', drilldownRoutes);

// Fallback Aliases
app.use('/api/liquidity', liquidityRoutes);
app.use('/api/lineage', lineageRoutes);
app.use('/api/rules', rulesRoutes);
app.use('/api/blotter', blotterRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/drilldown', drilldownRoutes);

app.use('/liquidity', liquidityRoutes);
app.use('/lineage', lineageRoutes);
app.use('/rules', rulesRoutes);
app.use('/blotter', blotterRoutes);
app.use('/reports', reportRoutes);
app.use('/drilldown', drilldownRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Hardened RegTech Gateway', security: 'Helmet + RateLimiting Active' });
});

// WebSocket Real-Time Stream
io.on('connection', (socket) => {
  fetchECBLiveRates().then((fx) => socket.emit('liveFxStream', { base: 'USD', rates: fx }));
  socket.on('disconnect', () => {});
});

setInterval(async () => {
  const fxData = await fetchECBLiveRates();
  io.emit('liveFxStream', { base: 'USD', rates: fxData, lastUpdated: new Date().toISOString() });
}, 10000);

setInterval(() => {
  const breachedLimits = [
    { type: 'LCR Threshold Breach', asset: 'FX Derivatives', exposure: '$18.5M', severity: 'CRITICAL', counterparty: 'Barclays Capital' },
    { type: 'Single Counterparty Limit', asset: 'Equities', exposure: '$42.1M', severity: 'HIGH', counterparty: 'Goldman Sachs' },
    { type: 'HQLA Buffer Deficit', asset: 'Fixed Income', exposure: '$11.0M', severity: 'WARNING', counterparty: 'JPMorgan Chase' },
  ];

  const randomAlert = breachedLimits[Math.floor(Math.random() * breachedLimits.length)];
  
  io.emit('riskAlert', {
    id: `ALT-${Date.now().toString().slice(-4)}`,
    ...randomAlert,
    timestamp: new Date().toLocaleTimeString(),
  });
}, 15000);

httpServer.listen(PORT, () => {
  console.log(`⚡ [RegTech Hardened Engine] Running on port ${PORT}`);
});