import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import foodRoutes from './routes/foodRoutes.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '3mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'Floop API', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);

const PORT = process.env.PORT || 5000;
async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI. Add it to server/.env before starting Floop.');
    process.exit(1);
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace-this')) {
    console.error('Set a private JWT_SECRET in server/.env before starting Floop.');
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Floop API running on http://localhost:${PORT}`));
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}
start();
