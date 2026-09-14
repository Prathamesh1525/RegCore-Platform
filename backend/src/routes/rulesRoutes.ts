import { Router } from 'express';
import { 
  getRules, 
  evaluateCompliance, 
  evaluateSingleTrade, 
  calculateSaccr 
} from '../controllers/rulesController.js';

const router = Router();

// Handle GET /api/v1/rules and POST /api/v1/rules
router.get('/', getRules);
router.post('/', getRules);

// Evaluation and calculation endpoints
router.get('/evaluate', evaluateCompliance);
router.post('/evaluate', evaluateCompliance);

router.post('/evaluate-single', evaluateSingleTrade);

router.get('/calculate-saccr', calculateSaccr);
router.post('/calculate-saccr', calculateSaccr);

export default router;