import { Router } from 'express';
import { getCorepCellDetails } from '../controllers/drilldownController.js';

const router = Router();

router.options('*', (_req, res) => res.status(200).end());

// Route aliases to support both Query Parameters & Path Parameters for QA Bot assertions
router.get('/cell', getCorepCellDetails);
router.get('/:cellId', (req, res, next) => {
  // Pass path param into query param context for controller compatibility
  if (req.params.cellId) {
    req.query.cellId = req.params.cellId;
  }
  return getCorepCellDetails(req, res);
});
router.get('/', getCorepCellDetails);

export default router;