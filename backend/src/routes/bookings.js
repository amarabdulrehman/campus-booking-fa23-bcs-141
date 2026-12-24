const router = require('express').Router();
const bookings = require('../services/bookings');
const { invalid } = require('../errors');
const { authenticate, authorize } = require('../middleware/auth');

const MAX_SEATS = 5;

router.use(authenticate);

router.post('/', authorize('student'), async (req, res) => {
  const { resourceId, seats = 1 } = req.body ?? {};
  const problems = [];
  if (typeof resourceId !== 'string' || !resourceId) problems.push({ field: 'resourceId', message: 'Choose an event' });
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    problems.push({ field: 'seats', message: `Seats must be a whole number from 1 to ${MAX_SEATS}` });
  }
  if (problems.length) throw invalid(problems);
  res.status(201).json(await bookings.create({ studentId: req.user.id, resourceId, seats }));
});

router.get('/mine', authorize('student'), async (req, res) => {
  res.json({ data: await bookings.listMine(req.user.id) });
});

// Not in the exam table: staff need to see bookings before they can change a status.
// Carried over from the midterm (Rule 3: staff list all reservations).
router.get('/', authorize('staff'), async (_req, res) => {
  res.json({ data: await bookings.listAll() });
});

router.patch('/:id/status', authorize('staff'), async (req, res) => {
  res.json(await bookings.changeStatus(req.params.id, req.body?.status));
});

module.exports = router;
