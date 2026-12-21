const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { auth, optionalAuth } = require('../middleware/auth');
const { isImage, findCommunity, findPost, formatPost } = require('../helpers');

const router = express.Router();

router.post('/posts', auth, async (req, res) => {
  const { title, body, community, image } = req.body;
  const found = await findCommunity(community || '');
  if (!found) return res.status(404).json({ message: 'Community not found' });
  if (!found.members.includes(req.user)) return res.status(403).json({ message: 'Join the community to post' });
  if (found.type === 'restricted' && found.creator !== req.user) {
    return res.status(403).json({ message: 'Only moderators can post in this community' });
  }
  if (!title || !title.trim()) return res.status(400).json({ message: 'Title is required' });
  if (title.trim().length > 300) return res.status(400).json({ message: 'Title must be 300 characters or less' });
  if (image && !isImage(image)) return res.status(400).json({ message: 'Image is invalid or too large' });

  const post = await Post.create({
    title: title.trim(),
    body: body || '',
    image: image || '',
    author: req.user,
    community: found.name,
  });
  res.status(201).json(await formatPost(post.toObject({ flattenMaps: true }), req.user));
});

router.get('/posts/:id', optionalAuth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const community = await findCommunity(post.community);
  res.json({
    ...(await formatPost(post, req.user)),
    moderator: community.creator,
    communityDescription: community.description,
  });
});

router.put('/posts/:id', auth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.author !== req.user) return res.status(403).json({ message: 'You can only edit your own posts' });

  const updated = await Post.findByIdAndUpdate(
    post._id,
    { body: req.body.body ?? post.body, edited: true, summary: '' },
    { new: true }
  ).lean();
  res.json(await formatPost(updated, req.user));
});

router.delete('/posts/:id', auth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const community = await findCommunity(post.community);
  if (post.author !== req.user && community.creator !== req.user) {
    return res.status(403).json({ message: 'Not allowed to delete this post' });
  }

  await Post.deleteOne({ _id: post._id });
  await Comment.deleteMany({ postId: post._id });
  res.json({ message: 'Post deleted' });
});

module.exports = router;
