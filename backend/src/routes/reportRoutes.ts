import { Router } from 'express';
import { getReportSummary, getAuditLogs } from '../controllers/reportController.js';
import { generateXbrlReport } from '../controllers/xbrlController.js';

const router = Router();

router.get('/', getReportSummary);
router.get('/summary', getReportSummary);
router.get('/audit-logs', getAuditLogs);
router.post('/xbrl/export', generateXbrlReport);

export default router;