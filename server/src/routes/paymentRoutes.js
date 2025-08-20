import { Router } from 'express';
import { initPaystackPayment, verifyPaystackPayment } from '../controllers/paymentController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/paystack/init', requireAuth, initPaystackPayment);
router.get('/paystack/verify', requireAuth, verifyPaystackPayment);

router.get('/paystack/public-key', (req, res) => {
  res.json({ publicKey: process.env.PAYSTACK_PUBLIC_KEY || '' });
});

export default router;

