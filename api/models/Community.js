const mongoose = require('mongoose');

const CommunitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }, { default: [] }],
  activeUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  privacity: { type: String, enum: ['public', 'private'], default: 'public' },
  code: { type: String },
  imageUrl: { type: String },
  thumbnailImageUrl: { type: String },
  coverImageUrl: { type: String },
  tags: [{ type: String }],
  status: { type: String, enum: ['active', 'inactive', 'deleted'], default: 'active' },
  events: [{
    title: String,
    description: String,
    date: Date
  }],
  memberLimit: { type: Number, default: 1000 },
}, {
  timestamps: true
});

module.exports = mongoose.model('Community', CommunitySchema);

