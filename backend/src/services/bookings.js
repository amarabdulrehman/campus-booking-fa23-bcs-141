const { randomUUID } = require('node:crypto');
const db = require('../db');
const { conflict, invalid, notFound } = require('../errors');
const { logger } = require('../logger');

const select = (from) => `
  SELECT b.id, b.resource_id AS "resourceId", r.title AS "resourceTitle", r.category, r.venue,
         r.starts_at AS "startsAt", b.student_id AS "studentId", u.name AS "studentName", b.seats, b.status,
         b.created_at AS "createdAt", b.updated_at AS "updatedAt"
  FROM ${from} b
  JOIN resources r ON r.id = b.resource_id
  JOIN users u ON u.id = b.student_id`;

// Forward only. completed and cancelled are final.
const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};
const STATUSES = Object.keys(TRANSITIONS);

async function create({ studentId, resourceId, seats }) {
  // Taking the seats and inserting the booking is one statement, so two students
  // racing for the last seat cannot both succeed: the second UPDATE matches no row.
  const [booking] = await db.query(
    `WITH taken AS (
       UPDATE resources SET seats_available = seats_available - $4
       WHERE id = $2 AND seats_available >= $4
       RETURNING id
     ), created AS (
       INSERT INTO bookings (id, resource_id, student_id, seats)
       SELECT $1, taken.id, $3, $4 FROM taken
       RETURNING *
     )
     ${select('created')}`,
    [`bkg_${randomUUID().slice(0, 8)}`, resourceId, studentId, seats],
  );
  if (booking) {
    logger.info({ bookingId: booking.id, resourceId, seats }, 'booking created');
    return booking;
  }

  const [resource] = await db.query('SELECT seats_available AS left FROM resources WHERE id = $1', [resourceId]);
  if (!resource) throw invalid([{ field: 'resourceId', message: 'Choose an event that exists' }]);
  logger.warn({ resourceId, requested: seats, available: resource.left }, 'booking rejected: no seats left');
  throw conflict(
    'NO_SEATS_LEFT',
    resource.left === 0
      ? 'No seats left for this event'
      : `No seats left for a booking of ${seats}: only ${resource.left} available`,
  );
}

const listMine = (studentId) =>
  db.query(`${select('bookings')} WHERE b.student_id = $1 ORDER BY b.created_at DESC, b.id`, [studentId]);

const listAll = () => db.query(`${select('bookings')} ORDER BY b.created_at DESC, b.id LIMIT 200`);

async function changeStatus(id, status) {
  if (!STATUSES.includes(status)) {
    throw invalid([{ field: 'status', message: `status must be one of ${STATUSES.join(', ')}` }]);
  }
  const allowedFrom = STATUSES.filter((from) => TRANSITIONS[from].includes(status));
  // The WHERE clause re-checks the current status, so two staff members clicking at
  // once cannot apply the same change (or give the seats back) twice.
  const [booking] = await db.query(
    `WITH changed AS (
       UPDATE bookings SET status = $2, updated_at = now()
       WHERE id = $1 AND status = ANY($3::text[])
       RETURNING *
     ), released AS (
       UPDATE resources r SET seats_available = r.seats_available + changed.seats
       FROM changed WHERE r.id = changed.resource_id AND changed.status = 'cancelled'
     )
     ${select('changed')}`,
    [id, status, allowedFrom],
  );
  if (booking) {
    logger.info({ bookingId: id, status }, 'booking status changed');
    return booking;
  }

  const [current] = await db.query('SELECT status FROM bookings WHERE id = $1', [id]);
  if (!current) throw notFound('Booking not found');
  throw conflict('INVALID_TRANSITION', `A ${current.status} booking cannot become ${status}`);
}

module.exports = { create, listMine, listAll, changeStatus };
