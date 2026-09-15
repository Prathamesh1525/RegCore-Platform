import { Router } from 'express';
import { getCorepCellDetails } from '../controllers/drilldownController.js';

const router = Router();

router.options('/cell', (_req, res) => res.status(200).end());
router.get('/cell', getCorepCellDetails);
router.get('/', getCorepCellDetails);

export default router;