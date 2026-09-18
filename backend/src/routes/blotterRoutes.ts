import { Router } from 'express';
import { getTrades, getAuditLogs, auditTrade, createTrade } from '../controllers/blotterController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();

router.options('*', (_req, res) => res.status(200).end());

// Public read endpoints
router.get('/', getTrades);
router.get('/audit-logs', getAuditLogs);

// Protected mutation endpoints (Blocks unauthorized external runners)
router.post('/', requireRole(['SUPER_ADMIN', 'SYSTEM_ADMIN', 'TRADER']), createTrade);
router.post('/audit', requireRole(['SUPER_ADMIN', 'SYSTEM_ADMIN', 'COMPLIANCE_OFFICER', 'RISK_MANAGER']), auditTrade);

export default router;