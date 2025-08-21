import axios from 'axios';
import Order from '../models/Order.js';

const paystackBase = 'https://api.paystack.co';

export async function initPaystackPayment(req, res) {
  try {
    const { email, amountKobo, metadata } = req.body;
    if (!email || !amountKobo) return res.status(400).json({ error: 'email and amountKobo required' });

    const response = await axios.post(
      `${paystackBase}/transaction/initialize`,
      {
        email,
        amount: amountKobo,
        currency: 'NGN',
        metadata: metadata || {}
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json(response.data.data);
  } catch (err) {
    const message = err.response?.data?.message || err.message;
    res.status(500).json({ error: message });
  }
}

export async function verifyPaystackPayment(req, res) {
  try {
    const { reference, orderId } = req.query;
    if (!reference) return res.status(400).json({ error: 'reference required' });

    const response = await axios.get(`${paystackBase}/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
      }
    });

    const status = response.data.data.status; // success, failed, etc

    if (orderId) {
      const order = await Order.findById(orderId);
      if (order) {
        order.paymentStatus = status === 'success' ? 'paid' : status === 'failed' ? 'failed' : order.paymentStatus;
        order.paymentReference = reference;
        await order.save();
      }
    }

    res.json({ status, data: response.data.data });
  } catch (err) {
    const message = err.response?.data?.message || err.message;
    res.status(500).json({ error: message });
  }
}

