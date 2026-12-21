const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 300 },
    body: { type: String, default: '' },
    image: { type: String, default: '' },
    author: { type: String, required: true },
    community: { type: String, required: true },
    votes: { type: Map, of: Number, default: {} },
    edited: { type: Boolean, default: false },
    summary: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Post', PostSchema);
