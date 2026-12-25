import bcrypt from 'bcrypt';
import { pool } from '../src/db.js';
import { SLOTS, today } from '../src/validation.js';

await pool.query("DELETE FROM users WHERE email = 'demo@sweety.test'");
const { rows: [user] } = await pool.query(
  'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
  ['Demo User', 'demo@sweety.test', await bcrypt.hash('Demo@1234', 10)],
);

// 45 days of data so that all three reports have something to show.
for (let daysAgo = 0; daysAgo < 45; daysAgo++) {
  const date = new Date(Date.parse(today()) - daysAgo * 86400000).toISOString().slice(0, 10);
  for (const [index, slot] of Object.keys(SLOTS).entries()) {
    const value = (index === 0 ? 90 : 130) + ((daysAgo * 7 + index * 11) % 40);
    await pool.query('INSERT INTO readings (user_id, date, slot, value) VALUES ($1, $2, $3, $4)', [user.id, date, slot, value]);
  }
}
console.log('Demo user: demo@sweety.test / Demo@1234');
await pool.end();
