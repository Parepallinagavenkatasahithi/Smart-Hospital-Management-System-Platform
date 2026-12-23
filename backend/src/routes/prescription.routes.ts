import { Router } from 'express';
import { getPrescriptions, createPrescription, dispensePrescription } from '../controllers/prescription.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, getPrescriptions);
router.post('/', authenticateToken, authorizeRoles('DOCTOR', 'MANAGEMENT'), createPrescription);
router.patch('/:id/dispense', authenticateToken, authorizeRoles('PHARMACIST', 'MANAGEMENT'), dispensePrescription);
export default router;
