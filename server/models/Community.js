const mongoose = require('mongoose');

const RuleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const CommunitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    topics: { type: [String], default: [] },
    type: { type: String, enum: ['public', 'restricted'], default: 'public' },
    icon: { type: String, default: '' },
    rules: { type: [RuleSchema], default: [] },
    creator: { type: String, required: true },
    members: { type: [String], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Community', CommunitySchema);
