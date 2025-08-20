import { Router } from 'express';
import { body } from 'express-validator';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from '../controllers/productController.js';

const router = Router();

router.get('/', listProducts);
router.get('/:id', getProduct);

router.post(
  '/',
  requireAuth,
  requireAdmin,
  [
    body('title').isString().isLength({ min: 2 }),
    body('price').isFloat({ min: 0 }),
    body('description').isString().isLength({ min: 5 })
  ],
  createProduct
);

router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  [
    body('title').optional().isString().isLength({ min: 2 }),
    body('price').optional().isFloat({ min: 0 }),
    body('description').optional().isString().isLength({ min: 5 })
  ],
  updateProduct
);

router.delete('/:id', requireAuth, requireAdmin, deleteProduct);

export default router;

