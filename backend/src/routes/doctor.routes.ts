import { Router } from 'express';
import { getDoctors } from '../controllers/doctor.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, authorizeRoles('PATIENT', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'MANAGEMENT'), getDoctors);
export default router;
