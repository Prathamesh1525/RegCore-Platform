import { Router } from 'express';
import { getUsers, updateUserRole } from '../controllers/userController.js';
import { requireRole } from '../middleware/rbacMiddleware.js';

const router = Router();

router.get('/', getUsers);
router.post('/', getUsers);
router.patch('/:id', requireRole(['SUPER_ADMIN']), updateUserRole);

export default router;