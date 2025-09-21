const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:MM:SS
    method: { type: String, enum: ['face', 'voice', 'manual'], default: 'face' },
    location: { lat: Number, lng: Number },
    deviceId: String,
    status: { type: String, enum: ['present', 'absent', 'rejected'], default: 'present' },
    note: String
});

module.exports = mongoose.model('Attendance', AttendanceSchema);