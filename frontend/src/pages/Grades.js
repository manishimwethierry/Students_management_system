import React, { useState, useEffect, useCallback } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import toast from 'react-hot-toast';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const INITIAL_FORM = {
  student: '', subject: '', examType: 'Quiz',
  marks: '', totalMarks: '100', academicYear: '',
  term: 'Term 1', class: '', section: '', remarks: '',
};

const Grades = () => {
  const { isAdmin } = useAuth();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ subject: '', examType: '', class: '', section: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editGrade, setEditGrade] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentResults, setStudentResults] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchGrades = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/grades', { params: { ...filters, page, limit: 10 } });
      setGrades(data.data);
      setPagination({ currentPage: data.currentPage, totalPages: data.totalPages });
    } catch {
      toast.error('Failed to load grades');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchGrades(1); }, [fetchGrades]);

  const searchStudents = async (q) => {
    if (!q) { setStudentResults([]); return; }
    try {
      const { data } = await api.get('/students', { params: { search: q, limit: 5 } });
      setStudentResults(data.data);
    } catch {}
  };

  useEffect(() => {
    const t = setTimeout(() => searchStudents(studentSearch), 300);
    return () => clearTimeout(t);
  }, [studentSearch]);

  const openAdd = () => {
    setEditGrade(null);
    setForm({ ...INITIAL_FORM, academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}` });
    setSelectedStudent(null);
    setStudentSearch('');
    setStudentResults([]);
    setModalOpen(true);
  };

  const openEdit = (grade) => {
    setEditGrade(grade);
    setSelectedStudent(grade.student);
    setStudentSearch(`${grade.student.firstName} ${grade.student.lastName}`);
    setForm({
      student: grade.student._id,
      subject: grade.subject,
      examType: grade.examType,
      marks: grade.marks,
      totalMarks: grade.totalMarks,
      academicYear: grade.academicYear,
      term: grade.term,
      class: grade.class,
      section: grade.section,
      remarks: grade.remarks || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.student) { toast.error('Please select a student'); return; }
    setSaving(true);
    try {
      if (editGrade) {
        await api.put(`/grades/${editGrade._id}`, form);
        toast.success('Grade updated');
      } else {
        await api.post('/grades', form);
        toast.success('Grade added');
      }
      setModalOpen(false);
      fetchGrades(pagination.currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grade?')) return;
    try {
      await api.delete(`/grades/${id}`);
      toast.success('Grade deleted');
      fetchGrades(pagination.currentPage);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const gradeColor = (g) => {
    if (g === 'A+' || g === 'A') return 'success';
    if (g === 'B') return 'info';
    if (g === 'C' || g === 'D') return 'warning';
    return 'danger';
  };

  const columns = [
    {
      key: 'student',
      label: 'Student',
      render: (val) => val ? `${val.firstName} ${val.lastName}` : '—',
    },
    { key: 'subject', label: 'Subject' },
    { key: 'examType', label: 'Exam Type' },
    {
      key: 'marks',
      label: 'Marks',
      render: (val, row) => `${val} / ${row.totalMarks}`,
    },
    {
      key: 'percentage',
      label: '%',
      render: (val) => `${val}%`,
    },
    {
      key: 'grade',
      label: 'Grade',
      render: (val) => <span className={`badge badge-${gradeColor(val)}`}>{val}</span>,
    },
    { key: 'term', label: 'Term' },
    { key: 'academicYear', label: 'Year' },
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
        <h2>Grades</h2>
        <p>Manage student academic performance and grades</p>
      </div>

      <div className="page-card">
        <div className="page-card-header">
          <div className="filters-bar">
            <input
              placeholder="Filter by subject..."
              value={filters.subject}
              onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
            />
            <select value={filters.examType} onChange={(e) => setFilters({ ...filters, examType: e.target.value })}>
              <option value="">All Exam Types</option>
              {['Quiz','Midterm','Final','Assignment','Project','Practical'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select value={filters.class} onChange={(e) => setFilters({ ...filters, class: e.target.value })}>
              <option value="">All Classes</option>
              {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <MdAdd /> Add Grade
          </button>
        </div>

        <Table columns={columns} data={grades} loading={loading} />
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={fetchGrades}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editGrade ? 'Edit Grade' : 'Add Grade'}
        size="md"
      >
        <form onSubmit={handleSubmit}>
          {/* Student search */}
          <div className="form-group" style={{ marginBottom: 16, position: 'relative' }}>
            <label>Student *</label>
            <div style={{ position: 'relative' }}>
              <MdSearch style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                placeholder="Search student by name or ID..."
                value={studentSearch}
                onChange={(e) => { setStudentSearch(e.target.value); setSelectedStudent(null); setForm({ ...form, student: '' }); }}
                style={{ paddingLeft: 32 }}
              />
            </div>
            {studentResults.length > 0 && !selectedStudent && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, background: 'white',
                border: '1px solid var(--border)', borderRadius: 8, zIndex: 10,
                boxShadow: 'var(--shadow-md)', maxHeight: 200, overflowY: 'auto',
              }}>
                {studentResults.map((s) => (
                  <div
                    key={s._id}
                    style={{ padding: '10px 14px', cursor: 'pointer', fontSize: 14, borderBottom: '1px solid #f1f5f9' }}
                    onMouseEnter={(e) => e.target.style.background = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.background = 'white'}
                    onClick={() => {
                      setSelectedStudent(s);
                      setStudentSearch(`${s.firstName} ${s.lastName} (${s.studentId})`);
                      setForm({ ...form, student: s._id, class: s.class, section: s.section });
                      setStudentResults([]);
                    }}
                  >
                    {s.firstName} {s.lastName} — {s.studentId} — Class {s.class}{s.section}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Subject *</label>
              <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Exam Type *</label>
              <select required value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}>
                {['Quiz','Midterm','Final','Assignment','Project','Practical'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Marks Obtained *</label>
              <input type="number" required min="0" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Total Marks *</label>
              <input type="number" required min="1" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Academic Year *</label>
              <input required placeholder="e.g. 2024-2025" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Term *</label>
              <select required value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })}>
                {['Term 1','Term 2','Term 3','Full Year'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Remarks</label>
              <textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editGrade ? 'Update Grade' : 'Add Grade'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Grades;
