import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';

/*
Props:
 - onCapture(descriptorArray) => called when face descriptor available and user clicks Mark
*/

export default function FaceCapture({ onCapture }) {
  const videoRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    async function loadModels() {
      try {
        // models should be in public/models
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
        setLoaded(true);
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (e) {
        console.error('model load error', e);
        setMsg('Unable to load face models. Put models in public/models.');
      }
    }
    loadModels();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(t => t.stop());
      }
    };
  }, []);

  const capture = async () => {
    if (!loaded) return setMsg('Models not loaded');
    const detection = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
    if (!detection) return setMsg('No face detected. Position your face in front of camera.');
    const descriptor = Array.from(detection.descriptor);
    setMsg('Face captured. Sending...');
    if (onCapture) onCapture(descriptor);
  };

  return (
    <div>
      <div>
        <video ref={videoRef} width="320" height="240" autoPlay muted style={{ border: '1px solid #ccc' }} />
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={capture} disabled={!loaded}>Mark Attendance (Capture Face)</button>
      </div>
      <div style={{ marginTop: 8 }}>{msg}</div>
    </div>
  );
}
