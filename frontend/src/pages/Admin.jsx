import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', role: 'student', roll: '' });

  const load = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      alert('Load users failed. (You need to be logged in as admin and include token in axios headers.)');
    }
  };

  useEffect(()=>{ load(); }, []);

  const create = async () => {
    try {
      await axios.post('/api/users', form);
      setForm({ name: '', email: '', role: 'student', roll: '' });
      load();
    } catch (err) {
      alert('create failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div>
      <h2>Admin</h2>
      <div style={{ marginBottom: 12 }}>
        <input placeholder="name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
        <input placeholder="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
        <input placeholder="roll" value={form.roll} onChange={e=>setForm({...form, roll:e.target.value})} />
        <select value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
          <option value="student">student</option>
          <option value="staff">staff</option>
          <option value="admin">admin</option>
        </select>
        <button onClick={create}>Create</button>
      </div>

      <div>
        <h3>Users</h3>
        <table border="1" cellPadding="6">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Roll</th></tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.roll}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
