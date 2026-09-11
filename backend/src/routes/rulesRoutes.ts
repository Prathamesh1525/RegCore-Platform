import { Router } from 'express';
import { getRules, evaluateCompliance } from '../controllers/rulesController.js';

const router = Router();

router.get('/', getRules);
router.post('/evaluate', evaluateCompliance);

export default router;