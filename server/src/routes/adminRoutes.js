import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = Router();

router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
  const [ordersCount, productsCount, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(10)
  ]);
  res.json({ ordersCount, productsCount, recentOrders });
});

export default router;

