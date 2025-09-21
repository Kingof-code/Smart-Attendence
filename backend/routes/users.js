const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ error: 'no token' });
    const token = header.split(' ')[1];
    try {
        const data = jwt.verify(token, JWT_SECRET);
        req.user = data;
        next();
    } catch (e) {
        res.status(401).json({ error: 'invalid token' });
    }
}

// admin-only: list users
router.get('/', authMiddleware, async(req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    const users = await User.find().select('-passwordHash -faceEmbedding -voiceEmbedding');
    res.json({ ok: true, users });
});

// admin: create user (simple)
router.post('/', authMiddleware, async(req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    const { name, email, role, roll } = req.body;
    if (!email || !name) return res.status(400).json({ error: 'missing' });
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ error: 'exists' });
    const u = await User.create({ name, email, role: role || 'student', roll });
    res.json({ ok: true, user: u });
});

// admin: enroll face (store embedding)
router.post('/enroll-face/:id', authMiddleware, async(req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    const { id } = req.params;
    const { faceEmbedding } = req.body;
    if (!faceEmbedding) return res.status(400).json({ error: 'missing embedding' });
    const user = await User.findByIdAndUpdate(id, { faceEmbedding }, { new: true });
    if (!user) return res.status(404).json({ error: 'not found' });
    res.json({ ok: true, user: { id: user._id, name: user.name } });
});

// admin: bind device for user
router.post('/bind-device/:id', authMiddleware, async(req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    const { id } = req.params;
    const { deviceId } = req.body;
    if (!deviceId) return res.status(400).json({ error: 'deviceId required' });
    const user = await User.findByIdAndUpdate(id, { deviceId }, { new: true });
    res.json({ ok: true, user: { id: user._id, deviceId: user.deviceId } });
});

module.exports = router;