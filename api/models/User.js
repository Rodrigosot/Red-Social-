const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },

    name: { type: String, default: '' },
    lastname: { type: String, default: '' },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['user', 'admin', 'moderator'], 
        default: 'user' 
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active'
    },
    profileImageUrl: { type: String }, // Image URL for profile picture
    lastLogin: { type: Date }, // Date of last login
    authTokens: [{ type: String }], // Array to store multiple authentication tokens if needed
    description: { type: String, default: '' },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // Referencia a usuarios que siguen
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // Referencia a usuarios que están siendo seguidos
    foros_creados: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community', default: [] }],
    foros_pertenecientes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community', default: [] }],
    profilePicture: { type: String, default: '' },
    coverPicture: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

