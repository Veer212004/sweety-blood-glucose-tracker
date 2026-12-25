import { Router } from 'express';
import { pool } from './db.js';
import { HttpError, checkDate, today } from './validation.js';

const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);

export function reportRange(type, date) {
  const [year, month] = date.split('-').map(Number); // month is 1-based here
  if (type === 'daily') return { from: date, to: date };
  if (type === 'month-to-date') return { from: iso(year, month - 1, 1), to: date };
  // Day 0 of a month is the last day of the month before it.
  if (type === 'monthly') return { from: iso(year, month - 2, 1), to: iso(year, month - 1, 0) };
  throw new HttpError(404, 'Unknown report.');
}

export const reports = Router();

reports.get('/:type', async (req, res) => {
  const date = checkDate(req.query.date ?? today());
  if (date > today()) throw new HttpError(400, 'Date cannot be in the future.');
  const { from, to } = reportRange(req.params.type, date);
  const params = [req.userId, from, to];
  const where = 'WHERE user_id = $1 AND date BETWEEN $2 AND $3';
  const { rows: [summary] } = await pool.query(
    `SELECT COUNT(*)::int AS count, MAX(value) AS highest, MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float AS average FROM readings ${where}`,
    params,
  );
  const result = { from, to, ...summary };
  if (req.params.type === 'daily') {
    const { rows } = await pool.query(
      `SELECT id, slot, value FROM readings ${where}
       ORDER BY array_position(ARRAY['fasting','after_breakfast','after_lunch','after_dinner'], slot)`,
      params,
    );
    result.readings = rows;
  }
  res.json(result);
});
