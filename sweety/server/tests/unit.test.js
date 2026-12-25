import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReading } from '../src/validation.js';
import { reportRange } from '../src/reports.js';

const reading = (changes) => ({ date: '2026-01-15', slot: 'fasting', value: 100, ...changes });

test('accepts boundary values', () => {
  for (const value of [40, 600]) assert.equal(checkReading(reading({ value })).value, value);
});

test('rejects bad input with clear messages', () => {
  assert.throws(() => checkReading(reading({ value: '' })), /enter a glucose value/);
  for (const value of [39, 601, 100.5, 'abc', true])
    assert.throws(() => checkReading(reading({ value })), /between 40 and 600/);
  assert.throws(() => checkReading(reading({ date: '2999-01-01' })), /future/);
  assert.throws(() => checkReading(reading({ date: '2026-02-30' })), /valid date/);
});

test('report date ranges', () => {
  assert.deepEqual(reportRange('month-to-date', '2026-10-15'), { from: '2026-10-01', to: '2026-10-15' });
  assert.deepEqual(reportRange('monthly', '2026-10-15'), { from: '2026-09-01', to: '2026-09-30' });
  assert.deepEqual(reportRange('monthly', '2026-01-10'), { from: '2025-12-01', to: '2025-12-31' });
});
