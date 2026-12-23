import { Router } from 'express';
import { getPatients, getPatientById, createPatient } from '../controllers/patient.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, authorizeRoles('DOCTOR', 'NURSE', 'RECEPTIONIST', 'MANAGEMENT'), getPatients);
router.get('/:id', authenticateToken, getPatientById);
router.post('/', authenticateToken, createPatient);

export default router;
