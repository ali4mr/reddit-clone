const Session = require('../models/Session');

async function findUsername(req) {
  const token = req.headers.authorization;
  if (!token) return null;
  const session = await Session.findOne({ token });
  return session ? session.username : null;
}

async function auth(req, res, next) {
  req.user = await findUsername(req);
  if (!req.user) return res.status(401).json({ message: 'Please log in first' });
  next();
}

async function optionalAuth(req, res, next) {
  req.user = await findUsername(req);
  next();
}

module.exports = { auth, optionalAuth };
