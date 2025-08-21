import Order from '../models/Order.js';
import { sendMail } from '../utils/mailer.js';

export async function createOrder(req, res) {
  const { items, shippingAddress, totalAmount, paymentReference, paymentGateway } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'No items' });
  }
  const normalizedItems = items.map(i => ({
    product: i.productId || i.product,
    title: i.title,
    quantity: i.quantity,
    size: i.size,
    price: i.price
  }));
  const order = await Order.create({
    user: req.user?._id,
    items: normalizedItems,
    shippingAddress,
    totalAmount,
    paymentReference,
    paymentGateway: paymentGateway || 'paystack',
    paymentStatus: paymentReference ? 'paid' : 'pending',
    orderStatus: 'processing'
  });
  try {
    const email = shippingAddress?.email || req.user?.email;
    if (email) {
      await sendMail({
        to: email,
        subject: `Order Confirmation #${order._id}`,
        text: `Thank you for your order. Total: NGN ${order.totalAmount}. Reference: ${order.paymentReference || ''}`
      });
    }
  } catch {}
  res.status(201).json({ order });
}

export async function myOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
}

export async function allOrders(req, res) {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json({ orders });
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json({ order });
}

export async function updateOrderStatus(req, res) {
  const { orderStatus } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { orderStatus },
    { new: true }
  );
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json({ order });
}

