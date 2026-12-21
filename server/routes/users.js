const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { auth, optionalAuth } = require('../middleware/auth');
const { isImage, score, publicUser, sendPage } = require('../helpers');

const router = express.Router();

router.put('/users/me', auth, async (req, res) => {
  const user = await User.findOne({ username: req.user });
  if (req.body.displayName !== undefined) user.displayName = String(req.body.displayName).slice(0, 30);
  if (req.body.bio !== undefined) user.bio = String(req.body.bio).slice(0, 200);
  if (req.body.avatar !== undefined) {
    if (req.body.avatar && !isImage(req.body.avatar)) return res.status(400).json({ message: 'Invalid image' });
    user.avatar = req.body.avatar;
  }
  await user.save();
  res.json(publicUser(user));
});

router.get('/users/:username', async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).lean();
  if (!user) return res.status(404).json({ message: 'User not found' });

  const posts = await Post.find({ author: user.username }).lean();
  const comments = await Comment.find({ author: user.username, deleted: false }).lean();
  const karma = [...posts, ...comments].reduce((sum, item) => sum + score(item), 0);
  res.json({ ...publicUser(user), karma, postCount: posts.length });
});

router.get('/users/:username/posts', optionalAuth, async (req, res) => {
  await sendPage(req, res, { author: req.params.username });
});

module.exports = router;
