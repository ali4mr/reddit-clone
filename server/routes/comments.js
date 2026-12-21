const express = require('express');
const Comment = require('../models/Comment');
const { auth, optionalAuth } = require('../middleware/auth');
const { findCommunity, findPost, findComment, formatComment, formatComments } = require('../helpers');

const router = express.Router();

router.get('/posts/:id/comments', optionalAuth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comments = await Comment.find({ postId: post._id }).sort({ createdAt: 1 }).lean();
  res.json(await formatComments(comments, req.user));
});

router.post('/posts/:id/comments', auth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!req.body.body || !req.body.body.trim()) return res.status(400).json({ message: 'Comment is empty' });

  const parentId = req.body.parentId || null;
  if (parentId) {
    const parent = await findComment(parentId);
    if (!parent || String(parent.postId) !== String(post._id)) {
      return res.status(400).json({ message: 'Parent comment not found' });
    }
  }

  const comment = await Comment.create({
    postId: post._id,
    parentId,
    author: req.user,
    body: req.body.body.trim(),
  });
  res.status(201).json(await formatComment(comment.toObject({ flattenMaps: true }), req.user));
});

router.put('/comments/:id', auth, async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment || comment.deleted) return res.status(404).json({ message: 'Comment not found' });
  if (comment.author !== req.user) return res.status(403).json({ message: 'You can only edit your own comments' });
  if (!req.body.body || !req.body.body.trim()) return res.status(400).json({ message: 'Comment is empty' });

  const updated = await Comment.findByIdAndUpdate(
    comment._id,
    { body: req.body.body.trim(), edited: true },
    { new: true }
  ).lean();
  res.json(await formatComment(updated, req.user));
});

router.delete('/comments/:id', auth, async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment || comment.deleted) return res.status(404).json({ message: 'Comment not found' });

  const post = await findPost(comment.postId);
  const community = await findCommunity(post.community);
  const isAuthor = comment.author === req.user;
  if (!isAuthor && community.creator !== req.user) {
    return res.status(403).json({ message: 'Not allowed to delete this comment' });
  }

  const updated = await Comment.findByIdAndUpdate(
    comment._id,
    { deleted: true, body: isAuthor ? '[deleted]' : '[removed]' },
    { new: true }
  ).lean();
  res.json(await formatComment(updated, req.user));
});

module.exports = router;
