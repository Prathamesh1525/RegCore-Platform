import { Router } from 'express';
import { generateXbrlReport } from '../controllers/xbrlController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();
router.post('/export', requireRole(['SUPER_ADMIN', 'COMPLIANCE_OFFICER']), generateXbrlReport);
router.get('/export', requireRole(['SUPER_ADMIN', 'COMPLIANCE_OFFICER']), generateXbrlReport);

export default router;