# Smart Attendance (Starter)

## Quick start (backend)
1. `cd backend`
2. `npm install`
3. create `.env`:
4. `npm run dev` (or `npm start`)

## Quick start (frontend)
1. `cd frontend`
2. `npm install`
3. Place face-api.js models into `frontend/public/models`:
- `face_recognition_model-weights_manifest.json` and related files for faceRecognitionNet
- `face_landmark_68_model-weights_manifest.json`
- `tiny_face_detector_model-weights_manifest.json`
(Alternatively load from a CDN.)
4. `npm run start` (Vite) — visit `http://localhost:5173` (or the port shown)

## Notes
- Admin and staff APIs are protected by JWT and basic role checks. For testing, use `/api/auth/register` to create an admin, then login via `/api/auth/login`.
- `attendance/mark` expects an array with the face descriptor (512/128 floats depending on model). The threshold is a simple Euclidean-based check; tune it to your data.
- Geofence center coordinates in `backend/routes/attendance.js` must be replaced with your college lat/lng and radius configured accordingly.
- This project is a starter example and is NOT production security-hardened.
