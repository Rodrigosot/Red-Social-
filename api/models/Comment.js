// models/Comment.js
const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    content: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    replies: [
        {
          content: { type: String, required: true },
          creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          createdAt: { type: Date, default: Date.now },
        },],
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
