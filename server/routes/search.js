const express = require('express');
const User = require('../models/User');
const Community = require('../models/Community');
const { publicUser, communitySummary } = require('../helpers');

const router = express.Router();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ communities: [], users: [] });

  const pattern = { $regex: escapeRegex(q), $options: 'i' };
  const communities = await Community.find({ name: pattern }).limit(10).lean();
  const users = await User.find({ username: pattern }).limit(10).lean();

  res.json({
    communities: communities.map((c) => ({ ...communitySummary(c), description: c.description })),
    users: users.map(publicUser),
  });
});

module.exports = router;
