import { Router } from 'express';
import { 
  getRules, 
  createRule,
  evaluateCompliance, 
  evaluateSingleTrade, 
  calculateSaccr 
} from '../controllers/rulesController.js';

const router = Router();

router.options('*', (_req, res) => res.status(200).end());

// Handle GET /api/v1/rules and POST /api/v1/rules (Create Rule Handler)
router.get('/', getRules);
router.post('/', createRule);

// Evaluation and calculation endpoints
router.get('/evaluate', evaluateCompliance);
router.post('/evaluate', evaluateCompliance);

router.post('/evaluate-single', evaluateSingleTrade);

router.get('/calculate-saccr', calculateSaccr);
router.post('/calculate-saccr', calculateSaccr);

export default router;