const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Session = require('../models/Session');
const { auth } = require('../middleware/auth');
const { publicUser } = require('../helpers');

const router = express.Router();

const hash = (text) => crypto.createHash('sha256').update(text).digest('hex');

async function startSession(user) {
  const token = crypto.randomUUID();
  await Session.create({ token, username: user.username });
  return { token, user: publicUser(user) };
}

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  if (!/^\w{3,20}$/.test(username)) {
    return res.status(400).json({ message: 'Username must be 3-20 letters, numbers or _' });
  }
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

  const taken = await User.findOne({
    $or: [{ username: { $regex: `^${username}$`, $options: 'i' } }, { email: String(email).toLowerCase() }],
  });
  if (taken) return res.status(409).json({ message: 'Username or email already taken' });

  const user = await User.create({ username, email: String(email).toLowerCase(), password: hash(password) });
  res.status(201).json(await startSession(user));
});

router.post('/login', async (req, res) => {
  const login = String(req.body.login || '');
  // strength: 2 makes the search ignore capital letters, so "Ali" finds "ali"
  const user = await User.findOne({ $or: [{ username: login }, { email: login.toLowerCase() }] })
    .collation({ locale: 'en', strength: 2 });
  if (!user || user.password !== hash(String(req.body.password || ''))) {
    return res.status(401).json({ message: 'Wrong username or password' });
  }
  res.json(await startSession(user));
});

router.post('/logout', auth, async (req, res) => {
  await Session.deleteOne({ token: req.headers.authorization });
  res.json({ message: 'Logged out' });
});

module.exports = router;
