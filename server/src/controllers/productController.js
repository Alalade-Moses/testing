import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const sampleProducts = [
  {
    _id: 'sample1',
    title: 'Floral Summer Dress',
    description: 'Lightweight floral dress perfect for warm days.',
    price: 15000,
    images: ['/images/placeholder.jpg'],
    sizes: ['S', 'M', 'L'],
    category: 'Summer',
    stock: 20,
    isFeatured: true
  },
  {
    _id: 'sample2',
    title: 'Elegant Evening Gown',
    description: 'Floor-length gown suitable for formal events.',
    price: 55000,
    images: ['/images/placeholder.jpg'],
    sizes: ['M', 'L'],
    category: 'Evening',
    stock: 8,
    isFeatured: true
  }
];

export async function listProducts(req, res) {
  const { q, category, featured } = req.query;
  const isDbReady = mongoose.connection.readyState === 1;
  if (!isDbReady) {
    let products = sampleProducts;
    if (q) products = products.filter(p => p.title.toLowerCase().includes(String(q).toLowerCase()));
    if (category) products = products.filter(p => p.category === category);
    if (featured) products = products.filter(p => p.isFeatured === (featured === 'true'));
    return res.json({ products });
  }
  const filter = {};
  if (q) filter.title = { $regex: q, $options: 'i' };
  if (category) filter.category = category;
  if (featured) filter.isFeatured = featured === 'true';
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ products });
}

export async function getProduct(req, res) {
  const isDbReady = mongoose.connection.readyState === 1;
  if (!isDbReady) {
    const product = sampleProducts.find(p => p._id === req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    return res.json({ product });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json({ product });
}

export async function createProduct(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const product = await Product.create(req.body);
  res.status(201).json({ product });
}

export async function updateProduct(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json({ product });
}

export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Deleted' });
}

