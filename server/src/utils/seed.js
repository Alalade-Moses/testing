import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import Product from '../models/Product.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const dresses = [
  {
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
    title: 'Elegant Evening Gown',
    description: 'Floor-length gown suitable for formal events.',
    price: 55000,
    images: ['/images/placeholder.jpg'],
    sizes: ['M', 'L'],
    category: 'Evening',
    stock: 8,
    isFeatured: true
  },
  {
    title: 'Casual Denim Dress',
    description: 'Comfortable denim dress for everyday wear.',
    price: 22000,
    images: ['/images/placeholder.jpg'],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Casual',
    stock: 15,
    isFeatured: false
  }
];

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.deleteMany({});
  await Product.insertMany(dresses);
  console.log('Seeded products:', dresses.length);
  process.exit(0);
}

run();

