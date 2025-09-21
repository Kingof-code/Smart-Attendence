const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const { euclideanDistance, cosineSimilarity } = require('../utils/embeddings');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// simple geofence check: center lat,lng and radius (meters) - configure as per your college
const GEOFENCE_CENTER = { lat: 12.9716, lng: 77.5946 }; // example (Bengaluru). Replace with college coords.
const GEOFENCE_RADIUS_METERS = 300; // 300 m

function toRad(val) { return val * Math.PI / 180; }

function distanceMeters(lat1, lon1, lat2, lon2) {
    // Haversine
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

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

// Mark attendance endpoint (student uses this)
router.post('/mark', async(req, res) => {
    try {
        // payload: { email, deviceId, lat, lng, faceEmbedding }
        const { email, deviceId, lat, lng, faceEmbedding } = req.body;
        if (!email || !deviceId || !lat || !lng || !faceEmbedding) return res.status(400).json({ error: 'missing fields' });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: 'user not found' });

        // device check
        if (user.deviceId && user.deviceId !== deviceId) {
            return res.status(403).json({ error: 'device mismatch' });
        }

        // geofence check
        const dist = distanceMeters(lat, lng, GEOFENCE_CENTER.lat, GEOFENCE_CENTER.lng);
        if (dist > GEOFENCE_RADIUS_METERS) {
            return res.status(403).json({ error: 'outside geofence' });
        }

        // face check: user must be enrolled
        if (!user.faceEmbedding || user.faceEmbedding.length === 0) {
            return res.status(403).json({ error: 'user not enrolled for face' });
        }

        // compare embeddings (euclidean)
        const d = euclideanDistance(user.faceEmbedding, faceEmbedding);
        // threshold: tuned for face-api descriptors (example ~0.55)
        const THRESH = 0.62;
        if (d > THRESH) {
            // rejected
            await Attendance.create({
                userId: user._id,
                date: new Date().toISOString().slice(0, 10),
                time: new Date().toTimeString().slice(0, 8),
                method: 'face',
                location: { lat, lng },
                deviceId,
                status: 'rejected',
                note: 'face not matched'
            });
            return res.status(403).json({ error: 'face not matched', distance: d });
        }

        // mark present
        const att = await Attendance.create({
            userId: user._id,
            date: new Date().toISOString().slice(0, 10),
            time: new Date().toTimeString().slice(0, 8),
            method: 'face',
            location: { lat, lng },
            deviceId,
            status: 'present'
        });

        res.json({ ok: true, attendance: att });
    } catch (err) {
        console.error('mark error', err);
        res.status(500).json({ error: 'server error' });
    }
});

// staff/admin: get attendance report for date
router.get('/report', authMiddleware, async(req, res) => {
    const { date } = req.query; // YYYY-MM-DD
    if (!date) return res.status(400).json({ error: 'date required' });
    // only staff or admin
    if (!['staff', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'forbidden' });

    const records = await Attendance.find({ date }).populate('userId', 'name email roll');
    res.json({ ok: true, records });
});

// export CSV (staff/admin)
router.get('/export', authMiddleware, async(req, res) => {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'date required' });
    if (!['staff', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'forbidden' });

    const records = await Attendance.find({ date }).populate('userId', 'name email roll');

    const csvWriter = createCsvWriter({
        path: `/tmp/attendance_${date}.csv`,
        header: [
            { id: 'name', title: 'Name' },
            { id: 'email', title: 'Email' },
            { id: 'roll', title: 'Roll' },
            { id: 'date', title: 'Date' },
            { id: 'time', title: 'Time' },
            { id: 'status', title: 'Status' },
            { id: 'method', title: 'Method' },
            { id: 'deviceId', title: 'DeviceId' },
            { id: 'lat', title: 'Lat' },
            { id: 'lng', title: 'Lng' },
            { id: 'note', title: 'Note' }
        ]
    });

    const data = records.map(r => ({
        name: r.userId ?.name || '-',
        email: r.userId ?.email || '-',
        roll: r.userId ?.roll || '-',
        date: r.date,
        time: r.time,
        status: r.status,
        method: r.method,
        deviceId: r.deviceId,
        lat: r.location ?.lat,
        lng: r.location ?.lng,
        note: r.note || ''
    }));



    await csvWriter.writeRecords(data);

    res.download(`/tmp/attendance_${date}.csv`, `attendance_${date}.csv`, (err) => {
        if (err) console.error('download err', err);
    });
});

module.exports = router;