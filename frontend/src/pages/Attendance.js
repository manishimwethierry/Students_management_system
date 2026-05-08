import React, { useState, useEffect, useCallback } from 'react';
import { MdAdd, MdEdit, MdDelete, MdEventNote } from 'react-icons/md';
import toast from 'react-hot-toast';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const STATUS_OPTIONS = ['Present', 'Absent', 'Late', 'Excused'];

const Attendance = () => {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ class: '', section: '', date: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    class: '', section: '', subject: '',
  });
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchRecords = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/attendance', { params: { ...filters, page, limit: 10 } });
      setRecords(data.data);
      setPagination({ currentPage: data.currentPage, totalPages: data.totalPages });
    } catch {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchRecords(1); }, [fetchRecords]);

  const loadStudentsForClass = async (cls, section) => {
    if (!cls || !section) return;
    try {
      const { data } = await api.get('/students', { params: { class: cls, section, limit: 100 } });
      setStudents(data.data);
      setAttendanceRows(data.data.map((s) => ({ student: s._id, status: 'Present', remarks: '' })));
    } catch {
      toast.error('Failed to load students');
    }
  };

  const openAdd = () => {
    setEditRecord(null);
    setForm({ date: new Date().toISOString().split('T')[0], class: '', section: '', subject: '' });
    setStudents([]);
    setAttendanceRows([]);
    setModalOpen(true);
  };

  const openEdit = async (record) => {
    setEditRecord(record);
    setForm({
      date: record.date?.split('T')[0] || '',
      class: record.class,
      section: record.section,
      subject: record.subject || '',
    });
    setStudents(record.records.map((r) => r.student));
    setAttendanceRows(record.records.map((r) => ({
      student: r.student._id,
      status: r.status,
      remarks: r.remarks || '',
    })));
    setModalOpen(true);
  };

  const handleClassChange = (cls, section) => {
    setForm((f) => ({ ...f, class: cls, section }));
    if (cls && section) loadStudentsForClass(cls, section);
  };

  const updateRow = (idx, field, value) => {
    setAttendanceRows((rows) => rows.map((r, i) => i === idx ? { ...r, [field]: value } : r));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (attendanceRows.length === 0) {
      toast.error('No students found for this class/section');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, records: attendanceRows };
      if (editRecord) {
        await api.put(`/attendance/${editRecord._id}`, payload);
        toast.success('Attendance updated');
      } else {
        await api.post('/attendance', payload);
        toast.success('Attendance marked successfully');
      }
      setModalOpen(false);
      fetchRecords(pagination.currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await api.delete(`/attendance/${id}`);
      toast.success('Record deleted');
      fetchRecords(pagination.currentPage);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (val) => new Date(val).toLocaleDateString(),
    },
    { key: 'class', label: 'Class' },
    { key: 'section', label: 'Section' },
    { key: 'subject', label: 'Subject', render: (val) => val || '—' },
    {
      key: 'records',
      label: 'Present / Total',
      render: (records) => {
        const present = records.filter((r) => r.status === 'Present' || r.status === 'Late').length;
        return `${present} / ${records.length}`;
      },
    },
    {
      key: 'markedBy',
      label: 'Marked By',
      render: (val) => val?.name || '—',
    },
    {
      key: '_id',
      label: 'Actions',
      render: (_, row) => (
        <div className="action-btns">
          <button className="icon-btn icon-btn-edit" onClick={() => openEdit(row)} title="Edit">
            <MdEdit />
          </button>
          {isAdmin && (
            <button className="icon-btn icon-btn-delete" onClick={() => handleDelete(row._id)} title="Delete">
              <MdDelete />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Attendance</h2>
        <p>Track and manage daily student attendance</p>
      </div>

      <div className="page-card">
        <div className="page-card-header">
          <div className="filters-bar">
            <select value={filters.class} onChange={(e) => setFilters({ ...filters, class: e.target.value })}>
              <option value="">All Classes</option>
              {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <select value={filters.section} onChange={(e) => setFilters({ ...filters, section: e.target.value })}>
              <option value="">All Sections</option>
              {['A','B','C','D'].map(s => <option key={s} value={s}>Section {s}</option>)}
            </select>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <MdAdd /> Mark Attendance
          </button>
        </div>

        <Table columns={columns} data={records} loading={loading} />
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={fetchRecords}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRecord ? 'Edit Attendance' : 'Mark Attendance'}
        size="xl"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid" style={{ marginBottom: 20 }}>
            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Class *</label>
              <select
                required
                value={form.class}
                onChange={(e) => handleClassChange(e.target.value, form.section)}
              >
                <option value="">Select Class</option>
                {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Section *</label>
              <select
                required
                value={form.section}
                onChange={(e) => handleClassChange(form.class, e.target.value)}
              >
                <option value="">Select Section</option>
                {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input
                placeholder="Optional"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
          </div>

          {students.length > 0 && (
            <div className="attendance-table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, idx) => (
                    <tr key={student._id || student}>
                      <td>{idx + 1}</td>
                      <td>
                        {typeof student === 'object'
                          ? `${student.firstName} ${student.lastName} (${student.studentId})`
                          : student}
                      </td>
                      <td>
                        <select
                          value={attendanceRows[idx]?.status || 'Present'}
                          onChange={(e) => updateRow(idx, 'status', e.target.value)}
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}
                        >
                          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <input
                          placeholder="Optional"
                          value={attendanceRows[idx]?.remarks || ''}
                          onChange={(e) => updateRow(idx, 'remarks', e.target.value)}
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, width: '100%' }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {students.length === 0 && form.class && form.section && (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--gray)' }}>
              <MdEventNote size={32} />
              <p>No students found for Class {form.class} - Section {form.section}</p>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editRecord ? 'Update' : 'Mark Attendance'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Attendance;
