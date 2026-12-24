const router = require('express').Router();
const resources = require('../services/resources');

const MAX_LIMIT = 100;

// Bad paging values fall back to a sensible page instead of failing a public read.
function toInt(value, fallback, max) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? Math.min(n, max) : fallback;
}

router.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const page = toInt(req.query.page, 1, 10_000);
  const limit = toInt(req.query.limit, 10, MAX_LIMIT);
  res.json(await resources.list({ page, limit, q }));
});

router.get('/:id', async (req, res) => {
  res.json(await resources.get(req.params.id));
});

module.exports = router;
