export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata' }).format(new Date());

export function checkDate(date) {
  const valid =
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().startsWith(date);
  if (!valid) throw new HttpError(400, 'Please enter a valid date.');
  return date;
}

export function checkReading({ date, slot, value } = {}) {
  if (value === undefined || value === null || value === '')
    throw new HttpError(400, 'Please enter a glucose value.');
  const number = ['number', 'string'].includes(typeof value) ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < 40 || number > 600)
    throw new HttpError(400, 'Value must be between 40 and 600 mg/dl.');
  checkDate(date);
  if (date > today()) throw new HttpError(400, 'Date cannot be in the future.');
  if (!Object.hasOwn(SLOTS, slot)) throw new HttpError(400, 'Please choose a time slot.');
  return { date, slot, value: number };
}
