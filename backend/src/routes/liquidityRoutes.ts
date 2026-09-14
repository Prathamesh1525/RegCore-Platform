import { Router } from 'express';
import * as liquidityController from '../controllers/liquidityController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();

// Handle both potential named exports gracefully
const stressTestHandler = 
  (liquidityController as any).runStressTest || 
  (liquidityController as any).runLiquidityStressTest || 
  (liquidityController as any).default;

router.get('/stress-test', stressTestHandler);
router.post('/stress-test', requireRole(['SUPER_ADMIN', 'RISK_MANAGER']), stressTestHandler);

export default router;