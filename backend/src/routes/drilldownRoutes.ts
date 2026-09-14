import { Router } from 'express';
import { getCellDrillDown } from '../controllers/drilldownController.js';

const router = Router();

router.get('/:cellId', getCellDrillDown);
router.get('/', getCellDrillDown);

export default router;