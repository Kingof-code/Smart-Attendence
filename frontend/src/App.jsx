import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Admin from './pages/Admin';
import Staff from './pages/Staff';
import Student from './pages/Student';

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
        <Link to="/" style={{ marginRight: 12 }}>Student</Link>
        <Link to="/staff" style={{ marginRight: 12 }}>Staff</Link>
        <Link to="/admin">Admin</Link>
      </nav>
      <div style={{ padding: 12 }}>
        <Routes>
          <Route path="/" element={<Student/>} />
          <Route path="/staff" element={<Staff/>} />
          <Route path="/admin" element={<Admin/>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
