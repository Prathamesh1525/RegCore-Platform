import { Router } from 'express';
import { getTrades, getAuditLogs, auditTrade, createTrade } from '../controllers/blotterController.js';
import { requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getTrades);
router.post('/', createTrade);
router.get('/audit-logs', getAuditLogs);
router.post('/audit', requireRole(['Compliance_Officer']), auditTrade);

export default router;