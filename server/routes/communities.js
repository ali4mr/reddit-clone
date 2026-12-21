const express = require('express');
const Community = require('../models/Community');
const { auth, optionalAuth } = require('../middleware/auth');
const { isImage, findCommunity, communitySummary, communityInfo, sendPage } = require('../helpers');

const router = express.Router();

router.get('/communities', async (req, res) => {
  const communities = await Community.find().lean();
  const top = communities
    .sort((a, b) => b.members.length - a.members.length)
    .slice(0, 5)
    .map(communitySummary);
  res.json(top);
});

router.get('/communities/joined', auth, async (req, res) => {
  const communities = await Community.find({ members: req.user }).lean();
  res.json(communities.map(communitySummary));
});

router.post('/communities', auth, async (req, res) => {
  const name = String(req.body.name || '').toLowerCase();
  if (!/^\w{3,21}$/.test(name)) {
    return res.status(400).json({ message: 'Name must be 3-21 letters, numbers or _' });
  }
  if (await findCommunity(name)) return res.status(409).json({ message: `r/${name} already exists` });
  if (!req.body.description || !req.body.description.trim()) {
    return res.status(400).json({ message: 'Description is required' });
  }

  const community = await Community.create({
    name,
    description: req.body.description.trim(),
    topics: (req.body.topics || []).slice(0, 3),
    type: req.body.type === 'restricted' ? 'restricted' : 'public',
    creator: req.user,
    members: [req.user],
  });
  res.status(201).json(communityInfo(community, req.user));
});

router.get('/communities/:name', optionalAuth, async (req, res) => {
  const community = await findCommunity(req.params.name);
  if (!community) return res.status(404).json({ message: 'Community not found' });
  res.json(communityInfo(community, req.user));
});

router.put('/communities/:name', auth, async (req, res) => {
  const community = await Community.findOne({ name: req.params.name.toLowerCase() });
  if (!community) return res.status(404).json({ message: 'Community not found' });
  if (community.creator !== req.user) {
    return res.status(403).json({ message: 'Only moderators can edit this community' });
  }

  const { icon, rules } = req.body;
  if (icon !== undefined) {
    if (icon && !isImage(icon)) return res.status(400).json({ message: 'Invalid image' });
    community.icon = icon;
  }
  if (rules !== undefined) {
    if (!Array.isArray(rules) || rules.length > 15) {
      return res.status(400).json({ message: 'You can have up to 15 rules' });
    }
    if (rules.some((r) => !r.title || !r.title.trim())) {
      return res.status(400).json({ message: 'Every rule needs a title' });
    }
    community.rules = rules.map((r) => ({
      title: r.title.trim().slice(0, 100),
      description: (r.description || '').trim().slice(0, 500),
    }));
  }
  await community.save();
  res.json(communityInfo(community, req.user));
});

router.post('/communities/:name/join', auth, async (req, res) => {
  const community = await Community.findOneAndUpdate(
    { name: req.params.name.toLowerCase() },
    { $addToSet: { members: req.user } },
    { new: true }
  );
  if (!community) return res.status(404).json({ message: 'Community not found' });
  res.json({ isMember: true, memberCount: community.members.length });
});

router.post('/communities/:name/leave', auth, async (req, res) => {
  const community = await findCommunity(req.params.name);
  if (!community) return res.status(404).json({ message: 'Community not found' });
  if (community.creator === req.user) {
    return res.status(400).json({ message: "Moderators can't leave their own community" });
  }

  const updated = await Community.findByIdAndUpdate(
    community._id,
    { $pull: { members: req.user } },
    { new: true }
  );
  res.json({ isMember: false, memberCount: updated.members.length });
});

router.get('/communities/:name/posts', optionalAuth, async (req, res) => {
  const community = await findCommunity(req.params.name);
  if (!community) return res.status(404).json({ message: 'Community not found' });
  await sendPage(req, res, { community: community.name });
});

module.exports = router;
