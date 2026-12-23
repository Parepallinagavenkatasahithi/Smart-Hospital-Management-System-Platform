import { Router } from 'express';
import { getPatients, getPatientById, createPatient } from '../controllers/patient.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, getPatients);
router.get('/:id', authenticateToken, getPatientById);
router.post('/', authenticateToken, authorizeRoles('RECEPTIONIST', 'MANAGEMENT'), createPatient);

export default router;
