const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { auth } = require('../middleware/auth');
const { score, findPost, findComment } = require('../helpers');

const router = express.Router();

async function voteOn(Model, item, req, res) {
  const value = Number(req.body.value);
  if (![1, -1, 0].includes(value)) return res.status(400).json({ message: 'Vote must be 1, -1 or 0' });

  const change = value === 0
    ? { $unset: { [`votes.${req.user}`]: '' } }
    : { $set: { [`votes.${req.user}`]: value } };

  const updated = await Model.findByIdAndUpdate(item._id, change, { new: true }).lean();
  res.json({ score: score(updated), myVote: value });
}

router.post('/posts/:id/vote', auth, async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  await voteOn(Post, post, req, res);
});

router.post('/comments/:id/vote', auth, async (req, res) => {
  const comment = await findComment(req.params.id);
  if (!comment || comment.deleted) return res.status(404).json({ message: 'Comment not found' });
  await voteOn(Comment, comment, req, res);
});

module.exports = router;
