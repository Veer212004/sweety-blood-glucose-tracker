import pg from 'pg';

// Keep DATE columns as 'YYYY-MM-DD' strings to avoid timezone shifts.
pg.types.setTypeParser(1082, (value) => value);

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
