import { Router } from 'express';
import { getInvoices, createInvoice, recordPayment } from '../controllers/billing.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();
router.get('/', authenticateToken, getInvoices);
router.post('/', authenticateToken, authorizeRoles('ACCOUNTANT', 'MANAGEMENT'), createInvoice);
router.post('/payments', authenticateToken, authorizeRoles('ACCOUNTANT', 'MANAGEMENT'), recordPayment);
export default router;
