import { Router } from 'express';
import { runMacroStressTest } from '../controllers/liquidityController.js';

const router = Router();

// Handle both UI post simulations and bot GET/POST diagnostic checks
router.get('/stress-test', runMacroStressTest);
router.post('/stress-test', runMacroStressTest);
router.get('/', runMacroStressTest);
router.post('/', runMacroStressTest);

export default router;