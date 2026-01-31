import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: '',
  });

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get('/employees/');
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      const d = err?.data;
      const msg = (typeof d?.detail === 'string' ? d.detail : null) || d?.error || err?.message || 'Failed to load employees';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleChange = (e) => {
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
      await api.post('/employees/', {
        employee_id: form.employee_id.trim().toUpperCase(),
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department.trim(),
      });
      setForm({ employee_id: '', full_name: '', email: '', department: '' });
      fetchEmployees();
    } catch (err) {
      setFormError(getValidationErrors(err?.data));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, employeeId) => {
    if (!window.confirm(`Delete employee ${employeeId}?`)) return;
    setDeletingId(id);
    setError(null);
    try {
      await api.delete(`/employees/${id}/`);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      const d = err?.data;
      const msg = (typeof d?.detail === 'string' ? d.detail : null) || d?.error || err?.message || 'Failed to delete';
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">Employee Management</h1>

      <div className="grid-2">
        <Card title="Add New Employee">
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="form-error">{formError}</div>}
            <div className="form-group">
              <label htmlFor="employee_id">Employee ID *</label>
              <input
                id="employee_id"
                name="employee_id"
                type="text"
                required
                placeholder="e.g. EMP001"
                value={form.employee_id}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="full_name">Full Name *</label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                placeholder="John Doe"
                value={form.full_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="john@company.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="department">Department *</label>
              <input
                id="department"
                name="department"
                type="text"
                required
                placeholder="e.g. Engineering"
                value={form.department}
                onChange={handleChange}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Employee'}
            </Button>
          </form>
        </Card>

        <Card title="All Employees">
          {loading && <LoadingSpinner />}
          {error && <ErrorMessage message={error} onRetry={fetchEmployees} />}
          {!loading && !error && employees.length === 0 && (
            <EmptyState
              icon="👥"
              title="No employees yet"
              message="Add your first employee using the form on the left."
            />
          )}
          {!loading && !error && employees.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td><strong>{emp.employee_id}</strong></td>
                      <td>{emp.full_name}</td>
                      <td>{emp.email}</td>
                      <td>{emp.department}</td>
                      <td>
                        <Button
                          variant="danger"
                          disabled={deletingId === emp.id}
                          onClick={() => handleDelete(emp.id, emp.employee_id)}
                        >
                          {deletingId === emp.id ? '...' : 'Delete'}
                        </Button>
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
