const db = require('../db');
const { notFound } = require('../errors');

const COLUMNS = `id, title, description, category, venue, starts_at AS "startsAt",
  capacity, seats_available AS "seatsAvailable"`;

async function list({ page, limit, q }) {
  // Escape LIKE wildcards so a search for "100%" means those characters.
  const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const where = 'WHERE title ILIKE $1 OR category ILIKE $1 OR venue ILIKE $1';
  const [data, [{ total }]] = await Promise.all([
    db.query(`SELECT ${COLUMNS} FROM resources ${where} ORDER BY starts_at, id LIMIT $2 OFFSET $3`, [
      pattern,
      limit,
      (page - 1) * limit,
    ]),
    db.query(`SELECT count(*)::int AS total FROM resources ${where}`, [pattern]),
  ]);
  return { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

async function get(id) {
  const [resource] = await db.query(`SELECT ${COLUMNS} FROM resources WHERE id = $1`, [id]);
  if (!resource) throw notFound('Event not found');
  return resource;
}

module.exports = { list, get };
