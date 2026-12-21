require('dotenv').config();
const crypto = require('crypto');
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('./models/User');
const Session = require('./models/Session');
const Community = require('./models/Community');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const data = require('./seedData');

const hash = (text) => crypto.createHash('sha256').update(text).digest('hex');

async function seed() {
  await connectDB();

  await User.deleteMany({});
  await Session.deleteMany({});
  await Community.deleteMany({});
  await Post.deleteMany({});
  await Comment.deleteMany({});

  await User.insertMany(data.users.map((u) => ({ ...u, password: hash(u.password) })));
  await Community.insertMany(data.communities);

  const postIds = {};
  for (const p of data.posts) {
    const { id, ...fields } = p;
    const post = await Post.create(fields);
    postIds[id] = post._id;
  }

  const commentIds = {};
  for (const c of data.comments) {
    const { id, postId, parentId, ...fields } = c;
    const comment = await Comment.create({
      ...fields,
      postId: postIds[postId],
      parentId: parentId ? commentIds[parentId] : null,
    });
    commentIds[id] = comment._id;
  }

  console.log('Demo data added. Log in as mizo / crazy strong passowrd');
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
