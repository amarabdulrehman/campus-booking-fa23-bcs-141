const jwt = require('jsonwebtoken');
const { unauthorized, forbidden } = require('../errors');

const TOKEN_TTL_SECONDS = 2 * 60 * 60;

function secret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is not set');
  return 'local-development-only';
}

const signToken = (user) =>
  jwt.sign({ name: user.name, role: user.role }, secret(), {
    subject: user.id,
    expiresIn: TOKEN_TTL_SECONDS,
    algorithm: 'HS256',
  });

function authenticate(req, _res, next) {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('UNAUTHENTICATED', 'Sign in to continue');
  const key = secret();
  try {
    const claims = jwt.verify(token, key, { algorithms: ['HS256'] });
    req.user = { id: claims.sub, name: claims.name, role: claims.role };
  } catch {
    throw unauthorized('INVALID_TOKEN', 'Your session has expired. Sign in again');
  }
  next();
}

const authorize = (role) => (req, _res, next) => {
  if (req.user.role !== role) throw forbidden(`This action needs the ${role} role`);
  next();
};

module.exports = { signToken, authenticate, authorize, TOKEN_TTL_SECONDS };
