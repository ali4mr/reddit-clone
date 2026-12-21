const mongoose = require('mongoose');
const User = require('./models/User');
const Community = require('./models/Community');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

const PAGE_SIZE = 10;

function isImage(text) {
  return typeof text === 'string' && text.startsWith('data:image/') && text.length < 300000;
}

function score(item) {
  return Object.values(item.votes || {}).reduce((sum, v) => sum + v, 0);
}

function publicUser(user) {
  return {
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatar: user.avatar || '',
    createdAt: user.createdAt,
  };
}

function findCommunity(name) {
  return Community.findOne({ name: String(name).toLowerCase() }).lean();
}

function findPost(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Post.findById(id).lean();
}

function findComment(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Comment.findById(id).lean();
}

function communitySummary(c) {
  return { name: c.name, icon: c.icon || '', memberCount: c.members.length };
}

function communityInfo(c, username) {
  return {
    name: c.name,
    description: c.description,
    topics: c.topics,
    type: c.type,
    icon: c.icon || '',
    rules: c.rules,
    creator: c.creator,
    createdAt: c.createdAt,
    memberCount: c.members.length,
    isMember: c.members.includes(username),
  };
}

async function avatarsOf(usernames) {
  const users = await User.find({ username: { $in: usernames } }).lean();
  const avatars = {};
  for (const u of users) avatars[u.username] = u.avatar || '';
  return avatars;
}

async function formatPosts(posts, username) {
  const ids = posts.map((p) => p._id);
  const avatars = await avatarsOf(posts.map((p) => p.author));
  const communities = await Community.find({ name: { $in: posts.map((p) => p.community) } }).lean();
  const comments = await Comment.find({ postId: { $in: ids } }).select('postId').lean();

  const icons = {};
  for (const c of communities) icons[c.name] = c.icon || '';
  const counts = {};
  for (const c of comments) counts[c.postId] = (counts[c.postId] || 0) + 1;

  return posts.map((p) => ({
    id: String(p._id),
    title: p.title,
    body: p.body,
    image: p.image || '',
    author: p.author,
    community: p.community,
    edited: p.edited,
    createdAt: p.createdAt,
    score: score(p),
    myVote: (p.votes || {})[username] || 0,
    commentCount: counts[p._id] || 0,
    authorAvatar: avatars[p.author] || '',
    communityIcon: icons[p.community] || '',
  }));
}

async function formatPost(post, username) {
  const [formatted] = await formatPosts([post], username);
  return formatted;
}

async function formatComments(comments, username) {
  const avatars = await avatarsOf(comments.map((c) => c.author));
  return comments.map((c) => ({
    id: String(c._id),
    postId: String(c.postId),
    parentId: c.parentId ? String(c.parentId) : null,
    author: c.author,
    body: c.body,
    edited: c.edited,
    deleted: c.deleted,
    createdAt: c.createdAt,
    score: score(c),
    myVote: (c.votes || {})[username] || 0,
    authorAvatar: c.deleted ? '' : avatars[c.author] || '',
  }));
}

async function formatComment(comment, username) {
  const [formatted] = await formatComments([comment], username);
  return formatted;
}

async function sendPage(req, res, filter) {
  const posts = await Post.find(filter).lean();

  const byNew = (a, b) => b.createdAt - a.createdAt;
  const byTop = (a, b) => score(b) - score(a) || byNew(a, b);
  posts.sort(req.query.sort === 'top' ? byTop : byNew);

  const page = Number(req.query.page) || 1;
  const items = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  res.json({ posts: await formatPosts(items, req.user), hasMore: posts.length > page * PAGE_SIZE });
}

module.exports = {
  isImage,
  score,
  publicUser,
  findCommunity,
  findPost,
  findComment,
  communitySummary,
  communityInfo,
  formatPost,
  formatComment,
  formatComments,
  sendPage,
};
