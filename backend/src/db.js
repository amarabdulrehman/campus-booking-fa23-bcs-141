// One query() function over two drivers:
//   DATABASE_URL set   -> node-postgres (Neon in production)
//   DATABASE_URL empty -> PGlite, a real Postgres running inside this process, seeded on first use
const { applySchema, seed } = require('./seed');

let clientPromise;

async function connect() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    return new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 10_000 });
  }
  if (process.env.NODE_ENV === 'production') throw new Error('DATABASE_URL is not set');
  const { PGlite } = await import('@electric-sql/pglite');
  const client = await PGlite.create();
  await applySchema(client);
  await seed(client);
  return client;
}

function getClient() {
  clientPromise ??= connect().catch((err) => {
    clientPromise = undefined; // let the next request try again
    throw err;
  });
  return clientPromise;
}

async function query(sql, params = []) {
  const client = await getClient();
  const { rows } = await client.query(sql, params);
  return rows;
}

module.exports = { query, getClient };
