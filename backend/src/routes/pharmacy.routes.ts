import { Router } from 'express';
import { getMedicines, addMedicine } from '../controllers/pharmacy.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, getMedicines);
router.post('/', authenticateToken, authorizeRoles('PHARMACIST', 'MANAGEMENT'), addMedicine);
export default router;
