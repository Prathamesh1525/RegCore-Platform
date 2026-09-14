import { Router } from 'express';
import { getDiscoveredRoutes } from '../controllers/telemetryController.js';

const router = Router();
router.get('/routes', getDiscoveredRoutes);

export default router;