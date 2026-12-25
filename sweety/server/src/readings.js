import { Router } from 'express';
import { pool } from './db.js';
import { HttpError, SLOTS, checkReading, checkDate } from './validation.js';

export const readings = Router();

const NOT_FOUND = 'Reading not found.';

function parseId(text) {
  if (!/^\d{1,9}$/.test(text)) throw new HttpError(404, NOT_FOUND);
  return Number(text);
}

async function save(userId, body, id) {
  const { date, slot, value } = checkReading(body);
  const { rows: [{ count }] } = await pool.query(
    'SELECT COUNT(*)::int AS count FROM readings WHERE user_id = $1 AND date = $2 AND id <> $3',
    [userId, date, id ?? 0],
  );
  if (count >= 4) throw new HttpError(409, 'You can add only 4 readings per day.');

  const sql = id
    ? 'UPDATE readings SET date = $2, slot = $3, value = $4 WHERE user_id = $1 AND id = $5 RETURNING id, date, slot, value'
    : 'INSERT INTO readings (user_id, date, slot, value) VALUES ($1, $2, $3, $4) RETURNING id, date, slot, value';
  try {
    const { rows } = await pool.query(sql, [userId, date, slot, value, ...(id ? [id] : [])]);
    if (!rows[0]) throw new HttpError(404, NOT_FOUND);
    return rows[0];
  } catch (error) {
    // The unique constraint also protects against two requests arriving together.
    if (error.code === '23505')
      throw new HttpError(409, `You already have an ${SLOTS[slot]} reading for this date.`);
    throw error;
  }
}

readings.get('/', async (req, res) => {
  const page = Math.max(1, Math.min(100000, parseInt(req.query.page, 10) || 1));
  const limit = Math.max(1, Math.min(200, parseInt(req.query.limit, 10) || 20));
  const from = req.query.from ? checkDate(req.query.from) : null;
  const to = req.query.to ? checkDate(req.query.to) : null;
  const where = `WHERE user_id = $1 AND ($2::date IS NULL OR date >= $2) AND ($3::date IS NULL OR date <= $3)`;
  const params = [req.userId, from, to];
  const [list, total] = await Promise.all([
    pool.query(
      `SELECT id, date, slot, value FROM readings ${where}
       ORDER BY date DESC, array_position(ARRAY['fasting','after_breakfast','after_lunch','after_dinner'], slot)
       LIMIT $4 OFFSET $5`,
      [...params, limit, (page - 1) * limit],
    ),
    pool.query(`SELECT COUNT(*)::int AS total FROM readings ${where}`, params),
  ]);
  res.json({ data: list.rows, page, limit, total: total.rows[0].total });
});

readings.post('/', async (req, res) => {
  res.status(201).json(await save(req.userId, req.body));
});

readings.put('/:id', async (req, res) => {
  res.json(await save(req.userId, req.body, parseId(req.params.id)));
});

readings.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    parseId(req.params.id),
    req.userId,
  ]);
  if (!rowCount) throw new HttpError(404, NOT_FOUND);
  res.status(204).end();
});
