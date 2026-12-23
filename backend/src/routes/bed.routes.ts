import { Router } from 'express';
import { getWards, updateBedStatus } from '../controllers/bed.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/wards', authenticateToken, getWards);
router.patch('/beds/:id/status', authenticateToken, authorizeRoles('NURSE', 'MANAGEMENT'), updateBedStatus);
export default router;
