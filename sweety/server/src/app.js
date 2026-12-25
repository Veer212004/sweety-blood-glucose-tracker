import express from 'express';
import { auth, requireAuth } from './auth.js';
import { readings } from './readings.js';
import { reports } from './reports.js';

export const app = express();
app.use(express.json());
app.use('/auth', auth);
app.use('/readings', requireAuth, readings);
app.use('/reports', requireAuth, reports);

app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : error.message });
});
