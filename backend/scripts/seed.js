// npm run seed             create the tables and any missing rows
// npm run seed -- --reset  drop everything first and start again
const { Pool } = require('pg');
const { applySchema, seed, reset } = require('../src/seed');

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    if (process.argv.includes('--reset')) await reset(pool);
    await applySchema(pool);
    await seed(pool);
    const { rows } = await pool.query(
      'SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM resources) AS resources, (SELECT count(*) FROM bookings) AS bookings',
    );
    console.log('Database ready:', rows[0]);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
