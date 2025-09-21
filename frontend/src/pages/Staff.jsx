import React, { useState } from 'react';
import axios from 'axios';

export default function Staff() {
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [records, setRecords] = useState([]);

  const fetch = async () => {
    try {
      const res = await axios.get('/api/attendance/report', { params: { date } });
      setRecords(res.data.records || []);
    } catch (err) {
      alert('fetch failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const download = () => {
    window.location = `/api/attendance/export?date=${date}`;
  };

  return (
    <div>
      <h2>Staff — Attendance Reports</h2>
      <div>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} />
        <button onClick={fetch}>Get Report</button>
        <button onClick={download} style={{ marginLeft: 8 }}>Export CSV</button>
      </div>
      <div style={{ marginTop: 12 }}>
        <table border="1" cellPadding="6">
          <thead><tr><th>Name</th><th>Email</th><th>Roll</th><th>Time</th><th>Status</th><th>Method</th></tr></thead>
          <tbody>
            {records.map(r=>(
              <tr key={r._id}>
                <td>{r.userId?.name}</td>
                <td>{r.userId?.email}</td>
                <td>{r.userId?.roll}</td>
                <td>{r.time}</td>
                <td>{r.status}</td>
                <td>{r.method}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
