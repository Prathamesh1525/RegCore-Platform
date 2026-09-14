import { Router } from 'express';
import { generateXbrlReport } from '../controllers/reportController.js';

const router = Router();

// Endpoint for XBRL generation & validation
router.post('/export', generateXbrlReport);
router.get('/export', generateXbrlReport);
router.post('/xbrl', generateXbrlReport);

export default router;