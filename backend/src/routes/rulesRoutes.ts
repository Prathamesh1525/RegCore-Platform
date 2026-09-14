import { Router } from 'express';
import { calculateSaccr } from '../controllers/rulesController.js';

const router = Router();

router.post('/calculate-saccr', calculateSaccr);
router.get('/calculate-saccr', calculateSaccr);
router.get('/evaluate', calculateSaccr);

export default router;