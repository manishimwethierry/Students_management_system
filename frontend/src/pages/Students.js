import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd, MdEdit, MdDelete, MdVisibility, MdSearch } from 'react-icons/md';
import toast from 'react-hot-toast';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', dateOfBirth: '',
  gender: 'Male', phone: '', class: '', section: '',
  guardianName: '', guardianPhone: '', guardianEmail: '',
  'address.street': '', 'address.city': '', 'address.state': '',
  'address.zipCode': '', 'address.country': '',
  status: 'Active',
};

const Students = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', class: '', section: '', status: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const fetchStudents = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      const { data } = await api.get('/students', { params });
      setStudents(data.data);
      setPagination({ currentPage: data.currentPage, totalPages: data.totalPages, total: data.total });
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchStudents(1); }, [fetchStudents]);

  const openAdd = () => {
    setEditStudent(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditStudent(student);
    setForm({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      dateOfBirth: student.dateOfBirth?.split('T')[0] || '',
      gender: student.gender,
      phone: student.phone || '',
      class: student.class,
      section: student.section,
      guardianName: student.guardianName || '',
      guardianPhone: student.guardianPhone || '',
      guardianEmail: student.guardianEmail || '',
      'address.street': student.address?.street || '',
      'address.city': student.address?.city || '',
      'address.state': student.address?.state || '',
      'address.zipCode': student.address?.zipCode || '',
      'address.country': student.address?.country || '',
      status: student.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        phone: form.phone,
        class: form.class,
        section: form.section,
        guardianName: form.guardianName,
        guardianPhone: form.guardianPhone,
        guardianEmail: form.guardianEmail,
        status: form.status,
        address: {
          street: form['address.street'],
          city: form['address.city'],
          state: form['address.state'],
          zipCode: form['address.zipCode'],
          country: form['address.country'],
        },
      };

      if (editStudent) {
        await api.put(`/students/${editStudent._id}`, payload);
        toast.success('Student updated successfully');
      } else {
        await api.post('/students', payload);
        toast.success('Student added successfully');
      }
      setModalOpen(false);
      fetchStudents(pagination.currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents(pagination.currentPage);
    } catch (err) {
      toast.error('Failed to delete student');
    }
  };

  const columns = [
    { key: 'studentId', label: 'ID', width: '100px' },
    {
      key: 'firstName',
      label: 'Name',
      render: (_, row) => `${row.firstName} ${row.lastName}`,
    },
    { key: 'email', label: 'Email' },
    { key: 'class', label: 'Class', width: '80px' },
    { key: 'section', label: 'Section', width: '80px' },
    { key: 'gender', label: 'Gender', width: '90px' },
    {
      key: 'status',
      label: 'Status',
      width: '100px',
      render: (val) => {
        const map = { Active: 'success', Inactive: 'danger', Graduated: 'info', Transferred: 'warning' };
        return <span className={`badge badge-${map[val] || 'gray'}`}>{val}</span>;
      },
    },
    {
      key: '_id',
      label: 'Actions',
      width: '120px',
      render: (_, row) => (
        <div className="action-btns">
          <button className="icon-btn icon-btn-view" onClick={() => navigate(`/students/${row._id}`)} title="View">
            <MdVisibility />
          </button>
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
        <h2>Students</h2>
        <p>Manage student records and information</p>
      </div>

      <div className="page-card">
        <div className="page-card-header">
          <div className="filters-bar">
            <div style={{ position: 'relative' }}>
              <MdSearch style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                placeholder="Search students..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                style={{ paddingLeft: 32 }}
              />
            </div>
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
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Graduated">Graduated</option>
              <option value="Transferred">Transferred</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <MdAdd /> Add Student
          </button>
        </div>

        <Table columns={columns} data={students} loading={loading} />
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={(p) => fetchStudents(p)}
        />
        <div style={{ padding: '0 20px 12px', fontSize: 13, color: 'var(--gray)' }}>
          Total: {pagination.total} students
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editStudent ? 'Edit Student' : 'Add New Student'}
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name *</label>
              <input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Date of Birth *</label>
              <input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select required value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Class *</label>
              <select required value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })}>
                <option value="">Select Class</option>
                {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Section *</label>
              <select required value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                <option value="">Select Section</option>
                {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Graduated">Graduated</option>
                <option value="Transferred">Transferred</option>
              </select>
            </div>
            <div className="form-group">
              <label>Guardian Name</label>
              <input value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Guardian Phone</label>
              <input value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Guardian Email</label>
              <input type="email" value={form.guardianEmail} onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Street</label>
              <input value={form['address.street']} onChange={(e) => setForm({ ...form, 'address.street': e.target.value })} />
            </div>
            <div className="form-group">
              <label>City</label>
              <input value={form['address.city']} onChange={(e) => setForm({ ...form, 'address.city': e.target.value })} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input value={form['address.state']} onChange={(e) => setForm({ ...form, 'address.state': e.target.value })} />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input value={form['address.country']} onChange={(e) => setForm({ ...form, 'address.country': e.target.value })} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editStudent ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Students;
