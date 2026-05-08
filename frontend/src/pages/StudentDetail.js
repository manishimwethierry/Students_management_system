import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MdArrowBack, MdPerson, MdHome, MdFamilyRestroom, MdSchool } from 'react-icons/md';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Dashboard.css';
import './StudentDetail.css';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/reports/student/${id}`)
      .then(({ data }) => setReport(data.data))
      .catch(() => toast.error('Failed to load student details'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="loading-spinner" /><p>Loading...</p></div>;
  if (!report) return <div>Student not found</div>;

  const { student, grades, attendance, avgGrade } = report;

  return (
    <div className="student-detail">
      <div className="detail-header">
        <button className="btn btn-outline btn-sm" onClick={() => navigate('/students')}>
          <MdArrowBack /> Back
        </button>
        <div>
          <h2>{student.firstName} {student.lastName}</h2>
          <p>Student ID: {student.studentId} &bull; Class {student.class} - {student.section}</p>
        </div>
        <span className={`badge badge-${student.status === 'Active' ? 'success' : 'gray'}`}>
          {student.status}
        </span>
      </div>

      <div className="detail-grid">
        {/* Personal Info */}
        <div className="page-card">
          <div className="page-card-header">
            <h3><MdPerson style={{ verticalAlign: 'middle', marginRight: 6 }} />Personal Information</h3>
          </div>
          <div className="page-card-body">
            <div className="info-grid">
              <InfoItem label="Full Name" value={`${student.firstName} ${student.lastName}`} />
              <InfoItem label="Email" value={student.email} />
              <InfoItem label="Phone" value={student.phone || '—'} />
              <InfoItem label="Date of Birth" value={student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '—'} />
              <InfoItem label="Gender" value={student.gender} />
              <InfoItem label="Enrollment Date" value={new Date(student.enrollmentDate).toLocaleDateString()} />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="page-card">
          <div className="page-card-header">
            <h3><MdHome style={{ verticalAlign: 'middle', marginRight: 6 }} />Address</h3>
          </div>
          <div className="page-card-body">
            <div className="info-grid">
              <InfoItem label="Street" value={student.address?.street || '—'} />
              <InfoItem label="City" value={student.address?.city || '—'} />
              <InfoItem label="State" value={student.address?.state || '—'} />
              <InfoItem label="Country" value={student.address?.country || '—'} />
            </div>
          </div>
        </div>

        {/* Guardian */}
        <div className="page-card">
          <div className="page-card-header">
            <h3><MdFamilyRestroom style={{ verticalAlign: 'middle', marginRight: 6 }} />Guardian Information</h3>
          </div>
          <div className="page-card-body">
            <div className="info-grid">
              <InfoItem label="Name" value={student.guardianName || '—'} />
              <InfoItem label="Phone" value={student.guardianPhone || '—'} />
              <InfoItem label="Email" value={student.guardianEmail || '—'} />
            </div>
          </div>
        </div>

        {/* Attendance Summary */}
        <div className="page-card">
          <div className="page-card-header">
            <h3>Attendance Summary</h3>
          </div>
          <div className="page-card-body">
            <div className="summary-stats">
              <div className="summary-stat summary-stat--success">
                <div className="summary-stat__value">{attendance.present}</div>
                <div className="summary-stat__label">Present</div>
              </div>
              <div className="summary-stat summary-stat--danger">
                <div className="summary-stat__value">{attendance.absent}</div>
                <div className="summary-stat__label">Absent</div>
              </div>
              <div className="summary-stat summary-stat--warning">
                <div className="summary-stat__value">{attendance.late}</div>
                <div className="summary-stat__label">Late</div>
              </div>
              <div className="summary-stat summary-stat--info">
                <div className="summary-stat__value">{attendance.attendanceRate}%</div>
                <div className="summary-stat__label">Rate</div>
              </div>
            </div>
          </div>
        </div>

        {/* Grades */}
        <div className="page-card detail-full">
          <div className="page-card-header">
            <h3><MdSchool style={{ verticalAlign: 'middle', marginRight: 6 }} />Academic Performance</h3>
            <span className="header-badge">Avg: {avgGrade}%</span>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Total</th>
                  <th>%</th>
                  <th>Grade</th>
                  <th>Term</th>
                </tr>
              </thead>
              <tbody>
                {grades.length === 0 ? (
                  <tr><td colSpan={7} className="table-empty">No grades recorded</td></tr>
                ) : (
                  grades.map((g) => (
                    <tr key={g._id}>
                      <td>{g.subject}</td>
                      <td>{g.examType}</td>
                      <td>{g.marks}</td>
                      <td>{g.totalMarks}</td>
                      <td>{g.percentage}%</td>
                      <td>
                        <span className={`badge badge-${gradeColor(g.grade)}`}>{g.grade}</span>
                      </td>
                      <td>{g.term}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div className="info-item">
    <span className="info-label">{label}</span>
    <span className="info-value">{value}</span>
  </div>
);

const gradeColor = (grade) => {
  if (grade === 'A+' || grade === 'A') return 'success';
  if (grade === 'B') return 'info';
  if (grade === 'C') return 'warning';
  if (grade === 'D') return 'warning';
  return 'danger';
};

export default StudentDetail;
