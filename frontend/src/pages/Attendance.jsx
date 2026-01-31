import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [filters, setFilters] = useState({ date_from: '', date_to: '', employee: '' });
  const [form, setForm] = useState({ employee: '', date: '', status: 'present' });

  const fetchEmployees = useCallback(async () => {
    try {
      const data = await api.get('/employees/');
      setEmployees(Array.isArray(data) ? data : []);
    } catch {
      setEmployees([]);
    }
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);
      if (filters.employee) params.append('employee', filters.employee);
      const qs = params.toString();
      const url = qs ? `/attendance/?${qs}` : '/attendance/';
      const data = await api.get(url);
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      const d = err?.data;
        setError((typeof d?.detail === 'string' ? d.detail : null) || d?.error || err?.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [filters.date_from, filters.date_to, filters.employee]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormError(null);
  };

  const getValidationErrors = (data) => {
    if (typeof data === 'string') return data;
    const d = data?.detail;
    if (typeof d === 'string') return d;
    if (Array.isArray(d) && d[0]?.msg) return d.map((x) => x.msg).join('. ');
    const messages = [];
    Object.entries(data || {}).forEach(([key, val]) => {
      const msg = Array.isArray(val) ? val[0] : val;
      if (msg) messages.push(typeof msg === 'string' ? msg : msg?.msg || JSON.stringify(msg));
    });
    return messages.join('. ') || 'Validation failed';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await api.post('/attendance/', {
        employee: parseInt(form.employee, 10),
        date: form.date,
        status: form.status,
      });
      setForm((prev) => ({ ...prev, date: '', status: 'present' }));
      fetchRecords();
    } catch (err) {
      setFormError(getValidationErrors(err?.data));
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="page">
      <h1 className="page-title">Attendance Management</h1>

      <div className="grid-2">
        <Card title="Mark Attendance">
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="form-error">{formError}</div>}
            <div className="form-group">
              <label htmlFor="employee">Employee *</label>
              <select
                id="employee"
                name="employee"
                required
                value={form.employee}
                onChange={handleFormChange}
              >
                <option value="">Select employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.employee_id} - {emp.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="date">Date *</label>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={form.date}
                onChange={handleFormChange}
                max={today}
              />
            </div>
            <div className="form-group">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                required
                value={form.status}
                onChange={handleFormChange}
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>
            <Button type="submit" disabled={submitting || employees.length === 0}>
              {submitting ? 'Saving...' : 'Mark Attendance'}
            </Button>
          </form>
        </Card>

        <Card title="Attendance Records">
          <div className="filters">
            <input
              type="date"
              name="date_from"
              placeholder="From"
              value={filters.date_from}
              onChange={handleFilterChange}
              className="filter-input"
            />
            <input
              type="date"
              name="date_to"
              placeholder="To"
              value={filters.date_to}
              onChange={handleFilterChange}
              className="filter-input"
            />
            <select
              name="employee"
              value={filters.employee}
              onChange={handleFilterChange}
              className="filter-input"
            >
              <option value="">All employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.employee_id} - {emp.full_name}</option>
              ))}
            </select>
          </div>

          {loading && <LoadingSpinner />}
          {error && <ErrorMessage message={error} onRetry={fetchRecords} />}
          {!loading && !error && records.length === 0 && (
            <EmptyState
              icon="📅"
              title="No attendance records"
              message="Mark attendance using the form on the left."
            />
          )}
          {!loading && !error && records.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.employee_id}</strong> {r.employee_name}</td>
                      <td>{r.date}</td>
                      <td>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
