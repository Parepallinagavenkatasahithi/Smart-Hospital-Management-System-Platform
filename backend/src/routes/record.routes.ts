import { Router } from 'express';
import { getMedicalRecords, createMedicalRecord } from '../controllers/record.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, getMedicalRecords);
router.post('/', authenticateToken, authorizeRoles('DOCTOR', 'NURSE', 'MANAGEMENT'), createMedicalRecord);
export default router;
