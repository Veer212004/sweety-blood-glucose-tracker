// Needs a running database (npm run db:setup). Test users are removed afterwards.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db.js';

const emails = [`a${Date.now()}@test.local`, `b${Date.now()}@test.local`];
after(async () => {
  await pool.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
  await pool.end();
});

async function register(email) {
  const res = await request(app).post('/auth/register').send({ name: 'Test', email, password: 'secret123' });
  assert.equal(res.status, 201);
  return `Bearer ${res.body.token}`;
}

test('readings: duplicates, privacy and report', async () => {
  const [alice, bob] = [await register(emails[0]), await register(emails[1])];
  const body = { date: '2026-01-15', slot: 'after_lunch', value: 120 };
  const add = () => request(app).post('/readings').set('Authorization', alice).send(body);

  const first = await add();
  assert.equal(first.status, 201);
  const second = await add();
  assert.equal(second.body.error, 'You already have an After lunch reading for this date.');

  const stolen = await request(app).delete(`/readings/${first.body.id}`).set('Authorization', bob);
  assert.equal(stolen.status, 404);

  const report = await request(app).get('/reports/daily?date=2026-01-15').set('Authorization', alice);
  assert.equal(report.body.average, 120);
  assert.equal(report.body.count, 1);
});
