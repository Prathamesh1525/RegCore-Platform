import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';

import lineageRoutes from './routes/lineageRoutes.js';
import rulesRoutes from './routes/rulesRoutes.js';
import blotterRoutes from './routes/blotterRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { fetchECBLiveRates } from './services/liveDataIngestion.js';
import { rbacContext } from './middleware/authMiddleware.js';

const app = express();
const PORT = 5001;

// 1. Cybersecurity Hardening: Helmet HTTP Security Headers
app.use(helmet());

// 2. Cybersecurity Hardening: API Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests from this IP. Rate limit enforced.' },
});

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(apiLimiter);
app.use(rbacContext);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] },
});

// REST Endpoints
app.use('/api/v1/lineage', lineageRoutes);
app.use('/api/v1/rules', rulesRoutes);
app.use('/api/v1/blotter', blotterRoutes);
app.use('/api/v1/reports', reportRoutes);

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
  console.log(`⚡ [RegTech Hardened Engine] Running on http://localhost:5001`);
});