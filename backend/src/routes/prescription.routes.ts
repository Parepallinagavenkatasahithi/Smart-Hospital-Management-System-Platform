import { Router } from 'express';
import { getPrescriptions, createPrescription, dispensePrescription } from '../controllers/prescription.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, authorizeRoles('PATIENT', 'DOCTOR', 'NURSE', 'PHARMACIST', 'MANAGEMENT'), getPrescriptions);
router.post('/', authenticateToken, createPrescription);
router.patch('/:id/dispense', authenticateToken, dispensePrescription);
export default router;
