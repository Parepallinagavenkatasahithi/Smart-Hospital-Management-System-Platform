import { Router } from 'express';
import { getMedicalRecords, createMedicalRecord } from '../controllers/record.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, authorizeRoles('PATIENT', 'DOCTOR', 'NURSE', 'MANAGEMENT'), getMedicalRecords);
router.post('/', authenticateToken, createMedicalRecord);
export default router;
