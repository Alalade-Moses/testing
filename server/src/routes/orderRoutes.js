import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { allOrders, createOrder, getOrder, myOrders, updateOrderStatus } from '../controllers/orderController.js';

const router = Router();

router.post('/', requireAuth, createOrder);
router.get('/mine', requireAuth, myOrders);
router.get('/:id', requireAuth, getOrder);
router.get('/', requireAuth, requireAdmin, allOrders);
router.put('/:id/status', requireAuth, requireAdmin, updateOrderStatus);

export default router;

