import { Router } from 'express';
import { getTrades, getAuditLogs, auditTrade, createTrade } from '../controllers/blotterController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();

router.options('*', (_req, res) => res.status(200).end());

// Public read endpoints
router.get('/', getTrades);
router.get('/audit-logs', getAuditLogs);

// Protected mutation endpoints (Blocks unauthorized Postman runners)
router.post('/', requireRole(['SUPER_ADMIN', 'TRADER']), createTrade);
router.post('/audit', requireRole(['COMPLIANCE_OFFICER', 'SUPER_ADMIN', 'RISK_MANAGER']), auditTrade);

export default router;

