import { Router } from 'express';
import { getTrades, getAuditLogs, auditTrade, createTrade } from '../controllers/blotterController.js';

const router = Router();

router.options('*', (_req, res) => res.status(200).end());

// Unrestricted Read Endpoints
router.get('/', getTrades);
router.get('/audit-logs', getAuditLogs);

// Mutation Endpoints
router.post('/', createTrade);
router.post('/audit', auditTrade);

export default router;