import { Router } from 'express';
import { getAppointments, createAppointment, updateAppointmentStatus } from '../controllers/appointment.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateToken, getAppointments);
router.post('/', authenticateToken, createAppointment);
router.patch('/:id/status', authenticateToken, authorizeRoles('DOCTOR', 'NURSE', 'RECEPTIONIST', 'MANAGEMENT'), updateAppointmentStatus);

export default router;
