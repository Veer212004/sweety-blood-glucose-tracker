import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { HttpError } from './validation.js';

export const auth = Router();

const session = (user) => ({
  token: jwt.sign({ id: user.id },
  process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { id: user.id, name: user.name, email: user.email },
});

const clean = (text) => (typeof text === 'string' ? text.trim() : '');

auth.post('/register', async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!name) throw new HttpError(400, 'Please enter your name.');

  if (!/^\S+@\S+\.\S+$/.test(email))

  throw new HttpError(400, 'Please enter a valid email.');
  
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72)
    throw new HttpError(400, 'Password must be 8 to 72 characters.');

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING id, name, email`,
    [name, email, await bcrypt.hash(password, 10)],
  );
  if (!rows[0]) throw new HttpError(409, 'This email is already registered.');
  res.status(201).json(session(rows[0]));
});

auth.post('/login', async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const ok = rows[0] && (await bcrypt.compare(String(req.body?.password ?? ''), rows[0].password_hash));
  if (!ok) throw new HttpError(401, 'Incorrect email or password.');
  res.json(session(rows[0]));
});

export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    throw new HttpError(401, 'Please log in again.');
  }
  next();
}
