const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: String,
    role: { type: String, enum: ['admin', 'staff', 'student'], default: 'student' },
    roll: String,
    deviceId: String,
    faceEmbedding: [Number], // store descriptor array
    voiceEmbedding: [Number],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);