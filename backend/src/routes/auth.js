const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { invalid, unauthorized } = require('../errors');
const { logger } = require('../logger');
const { signToken, TOKEN_TTL_SECONDS } = require('../middleware/auth');

// Compared against when the username is unknown, so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  const problems = [];
  if (typeof username !== 'string' || !username.trim()) problems.push({ field: 'username', message: 'Username is required' });
  if (typeof password !== 'string' || !password) problems.push({ field: 'password', message: 'Password is required' });
  if (problems.length) throw invalid(problems);

  const [user] = await db.query('SELECT * FROM users WHERE username = $1', [username.trim().toLowerCase()]);
  const matches = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !matches) {
    logger.warn('login failed');
    throw unauthorized('INVALID_CREDENTIALS', 'Wrong username or password');
  }

  logger.info({ userId: user.id, role: user.role }, 'login succeeded');
  res.json({
    accessToken: signToken(user),
    expiresIn: TOKEN_TTL_SECONDS,
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  });
});

module.exports = router;
