const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// register (admin can create users; this endpoint used for initial admin signup or simple flow)
router.post('/register', async(req, res) => {
    try {
        const { name, email, password, role, roll } = req.body;
        if (!email || !password || !name) return res.status(400).json({ error: 'missing fields' });
        const exist = await User.findOne({ email });
        if (exist) return res.status(400).json({ error: 'email exists' });
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, passwordHash: hash, role: role || 'student', roll });
        return res.json({ ok: true, user: { id: user._id, email: user.email, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'server error' });
    }
});

// login
router.post('/login', async(req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'missing credentials' });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'invalid' });
    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if (!ok) return res.status(401).json({ error: 'invalid' });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ ok: true, token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
});

module.exports = router;