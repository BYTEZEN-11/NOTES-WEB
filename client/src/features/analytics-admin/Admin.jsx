import { useEffect, useState } from 'react';
import { adminService, analyticsService } from '../../api/services.js';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [u, s] = await Promise.all([adminService.users(), analyticsService.summary()]);
        setUsers(u?.data?.items || []);
        setSummary(s?.data || null);
      } catch (e) { setErr(e.response?.data?.message || 'Admin failed'); }
    })();
  }, []);

  const setRole = async (id, role) => {
    try { await adminService.setRole(id, role); setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u))); }
    catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  if (err) return <div className="alert error">{err}</div>;

  return (
    <div className="admin-page">
      <h2>Admin</h2>
      {summary && (
        <section className="card">
          <h3>Analytics summary</h3>
          <p>Total notes: {summary.total}</p>
          <p>Top tags:</p>
          <ul>{(summary.topTags || []).map((t) => <li key={t._id}>#{t._id} ({t.count})</li>)}</ul>
        </section>
      )}
      <section className="card">
        <h3>Users</h3>
        <table className="users-table">
          <thead><tr><th>Email</th><th>Role</th><th>Action</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  {u.role === 'admin' ? (
                    <button className="btn ghost small" onClick={() => setRole(u._id, 'user')}>Demote</button>
                  ) : (
                    <button className="btn ghost small" onClick={() => setRole(u._id, 'admin')}>Promote</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}