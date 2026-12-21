const express = require('express');
const Community = require('../models/Community');
const { optionalAuth } = require('../middleware/auth');
const { sendPage } = require('../helpers');

const router = express.Router();

router.get('/feed', optionalAuth, async (req, res) => {
  const joined = req.user ? await Community.find({ members: req.user }).distinct('name') : [];
  const showAll = req.query.all === 'true' || joined.length === 0;
  await sendPage(req, res, showAll ? {} : { community: { $in: joined } });
});

module.exports = router;
