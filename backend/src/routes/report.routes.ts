import { Router } from 'express';
import { getExecutiveAnalytics } from '../controllers/report.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/executive', authenticateToken, authorizeRoles('MANAGEMENT'), getExecutiveAnalytics);
export default router;
