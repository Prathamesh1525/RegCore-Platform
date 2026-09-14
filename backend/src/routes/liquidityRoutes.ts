import { Router } from 'express';
import { runMacroStressTest } from '../controllers/liquidityController.js';

const router = Router();

router.post('/stress-test', runMacroStressTest);
router.get('/stress-test', runMacroStressTest);

export default router;