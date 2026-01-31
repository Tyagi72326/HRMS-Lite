import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState({ employees: 0, attendance: 0 });
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [empRes, attRes, sumRes] = await Promise.all([
          api.get('/employees/'),
          api.get('/attendance/'),
          api.get('/attendance/summary/').catch(() => []),
        ]);
        if (cancelled) return;
        setStats({
          employees: Array.isArray(empRes) ? empRes.length : 0,
          attendance: Array.isArray(attRes) ? attRes.length : 0,
        });
        setSummary(Array.isArray(sumRes) ? sumRes : []);
      } catch (err) {
        if (!cancelled) {
          const d = err?.data;
          setError((typeof d?.detail === 'string' ? d.detail : null) || d?.error || err?.message || 'Failed to load dashboard');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Overview of your HRMS Lite</p>

      <div className="stats-grid">
        <div className="stat-card stat-employees">
          <span className="stat-icon">👥</span>
          <div>
            <p className="stat-value">{stats.employees}</p>
            <p className="stat-label">Total Employees</p>
          </div>
        </div>
        <div className="stat-card stat-attendance">
          <span className="stat-icon">📋</span>
          <div>
            <p className="stat-value">{stats.attendance}</p>
            <p className="stat-label">Attendance Records</p>
          </div>
        </div>
      </div>

      {summary.length > 0 && (
        <Card title="Present Days per Employee (Bonus)">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Present Days</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.employee_id}</strong></td>
                    <td>{s.full_name}</td>
                    <td>{s.department}</td>
                    <td>{s.present_days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
