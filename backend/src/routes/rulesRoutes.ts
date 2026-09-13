import { Router } from 'express';
import { getRules, evaluateCompliance, evaluateSingleTrade } from '../controllers/rulesController.js';

const router = Router();

router.get('/', getRules);
router.get('/evaluate', evaluateCompliance);
router.post('/evaluate', evaluateCompliance);
router.post('/calculate-saccr', evaluateSingleTrade);

export default router;