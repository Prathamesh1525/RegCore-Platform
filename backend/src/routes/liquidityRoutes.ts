import { Router } from 'express';
import { runStressTest } from '../controllers/liquidityController.js';

const router = Router();

router.get('/stress-test', runStressTest);
router.post('/stress-test', runStressTest);

export default router;