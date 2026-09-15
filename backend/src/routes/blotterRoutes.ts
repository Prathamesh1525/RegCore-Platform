import { Router } from 'express';
import { getTrades, getAuditLogs, auditTrade, createTrade } from '../controllers/blotterController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();

router.get('/', getTrades);
router.post('/', createTrade);
router.get('/audit-logs', getAuditLogs);
router.post('/audit', requireRole(['COMPLIANCE_OFFICER', 'SUPER_ADMIN', 'RISK_MANAGER']), auditTrade);

export default router;