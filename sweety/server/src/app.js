import express from 'express';
import cors from 'cors';
import { auth, requireAuth } from './auth.js';
import { readings } from './readings.js';
import { reports } from './reports.js';

export const app = express();

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:5173',
    process.env.CLIENT_URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Sweety API is running' });
});

app.use('/auth', auth);
app.use('/readings', requireAuth, readings);
app.use('/reports', requireAuth, reports);

app.use((error, req, res, next) => {
  const status = error.status || 500;

  if (status === 500) console.error(error);

  res.status(status).json({
    error: status === 500
      ? 'Something went wrong. Please try again.'
      : error.message
  });
});