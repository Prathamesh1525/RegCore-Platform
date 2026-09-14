import { Router } from 'express';
import { runStressTest } from '../controllers/liquidityController.js';

const router = Router();

// Mount both GET and POST for full Postman and browser flexibility
router.get('/stress-test', runStressTest);
router.post('/stress-test', runStressTest);

export default router;