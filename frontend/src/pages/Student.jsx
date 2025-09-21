import React, { useState } from 'react';
import FaceCapture from '../components/FaceCapture';
import { getDeviceId } from '../components/DeviceChecker';
import axios from 'axios';

export default function Student() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleMark = async (descriptor) => {
    try {
      if (!email) return setMessage('Enter your email first');
      // get location
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const payload = {
          email,
          deviceId: getDeviceId(),
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          faceEmbedding: descriptor
        };
        const res = await axios.post('/api/attendance/mark', payload);
        if (res.data.ok) setMessage('Attendance marked ✅');
        else setMessage('Error: ' + (res.data.error || 'unknown'));
      }, (err) => {
        setMessage('Enable location');
      });
    } catch (err) {
      setMessage('Failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div>
      <h2>Student — Mark Attendance</h2>
      <div style={{ marginBottom: 8 }}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your email" />
      </div>
      <FaceCapture onCapture={handleMark} />
      <div style={{ marginTop: 12 }}>{message}</div>
    </div>
  );
}
