import React, { useState } from 'react';
import { MdBarChart, MdEventNote, MdGrade, MdPerson } from 'react-icons/md';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Dashboard.css';
import './Reports.css';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('attendance');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  // Attendance report filters
  const [attFilters, setAttFilters] = useState({ class: '', section: '', startDate: '', endDate: '' });
  // Grade report filters
  const [gradeFilters, setGradeFilters] = useState({ class: '', section: '', academicYear: '', term: '', subject: '' });
  // Student report
  const [studentId, setStudentId] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentResults, setStudentResults] = useState([]);

  const searchStudents = async (q) => {
    if (!q) { setStudentResults([]); return; }
    try {
      const { data } = await api.get('/students', { params: { search: q, limit: 5 } });
      setStudentResults(data.data);
    } catch {}
  };

  const generateAttendanceReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/attendance', { params: attFilters });
      setReportData({ type: 'attendance', ...data.data });
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const generateGradeReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/grades', { params: gradeFilters });
      setReportData({ type: 'grades', ...data.data });
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const generateStudentReport = async () => {
    if (!studentId) { toast.error('Please select a student'); return; }
    setLoading(true);
    try {
      const { data } = await api.get(`/reports/student/${studentId}`);
      setReportData({ type: 'student', ...data.data });
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'attendance', label: 'Attendance Report', icon: <MdEventNote /> },
    { id: 'grades', label: 'Grade Report', icon: <MdGrade /> },
    { id: 'student', label: 'Student Report Card', icon: <MdPerson /> },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Reports</h2>
        <p>Generate and view academic reports</p>
      </div>

      <div className="report-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`report-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => { setActiveTab(tab.id); setReportData(null); }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Attendance Report */}
      {activeTab === 'attendance' && (
        <div className="page-card" style={{ marginBottom: 16 }}>
          <div className="page-card-header"><h3>Attendance Report Filters</h3></div>
          <div className="page-card-body">
            <div className="form-grid">
              <div className="form-group">
                <label>Class</label>
                <select value={attFilters.class} onChange={(e) => setAttFilters({ ...attFilters, class: e.target.value })}>
                  <option value="">All Classes</option>
                  {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Section</label>
                <select value={attFilters.section} onChange={(e) => setAttFilters({ ...attFilters, section: e.target.value })}>
                  <option value="">All Sections</option>
                  {['A','B','C','D'].map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" value={attFilters.startDate} onChange={(e) => setAttFilters({ ...attFilters, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input type="date" value={attFilters.endDate} onChange={(e) => setAttFilters({ ...attFilters, endDate: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={generateAttendanceReport} disabled={loading}>
                <MdBarChart /> {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grade Report */}
      {activeTab === 'grades' && (
        <div className="page-card" style={{ marginBottom: 16 }}>
          <div className="page-card-header"><h3>Grade Report Filters</h3></div>
          <div className="page-card-body">
            <div className="form-grid">
              <div className="form-group">
                <label>Class</label>
                <select value={gradeFilters.class} onChange={(e) => setGradeFilters({ ...gradeFilters, class: e.target.value })}>
                  <option value="">All Classes</option>
                  {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Section</label>
                <select value={gradeFilters.section} onChange={(e) => setGradeFilters({ ...gradeFilters, section: e.target.value })}>
                  <option value="">All Sections</option>
                  {['A','B','C','D'].map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Academic Year</label>
                <input placeholder="e.g. 2024-2025" value={gradeFilters.academicYear} onChange={(e) => setGradeFilters({ ...gradeFilters, academicYear: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Term</label>
                <select value={gradeFilters.term} onChange={(e) => setGradeFilters({ ...gradeFilters, term: e.target.value })}>
                  <option value="">All Terms</option>
                  {['Term 1','Term 2','Term 3','Full Year'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input placeholder="Filter by subject" value={gradeFilters.subject} onChange={(e) => setGradeFilters({ ...gradeFilters, subject: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={generateGradeReport} disabled={loading}>
                <MdBarChart /> {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Report */}
      {activeTab === 'student' && (
        <div className="page-card" style={{ marginBottom: 16 }}>
          <div className="page-card-header"><h3>Student Report Card</h3></div>
          <div className="page-card-body">
            <div className="form-group" style={{ maxWidth: 400, position: 'relative' }}>
              <label>Search Student</label>
              <input
                placeholder="Type student name or ID..."
                value={studentSearch}
                onChange={(e) => { setStudentSearch(e.target.value); searchStudents(e.target.value); }}
              />
              {studentResults.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, background: 'white',
                  border: '1px solid var(--border)', borderRadius: 8, zIndex: 10,
                  boxShadow: 'var(--shadow-md)',
                }}>
                  {studentResults.map((s) => (
                    <div
                      key={s._id}
                      style={{ padding: '10px 14px', cursor: 'pointer', fontSize: 14, borderBottom: '1px solid #f1f5f9' }}
                      onClick={() => {
                        setStudentId(s._id);
                        setStudentSearch(`${s.firstName} ${s.lastName} (${s.studentId})`);
                        setStudentResults([]);
                      }}
                    >
                      {s.firstName} {s.lastName} — {s.studentId}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={generateStudentReport} disabled={loading || !studentId}>
                <MdPerson /> {loading ? 'Generating...' : 'Generate Report Card'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Output */}
      {reportData && (
        <div className="report-output">
          {reportData.type === 'attendance' && <AttendanceReportView data={reportData} />}
          {reportData.type === 'grades' && <GradeReportView data={reportData} />}
          {reportData.type === 'student' && <StudentReportView data={reportData} />}
        </div>
      )}
    </div>
  );
};

const AttendanceReportView = ({ data }) => (
  <div className="page-card">
    <div className="page-card-header"><h3>Attendance Summary Report</h3></div>
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>ID</th>
            <th>Present</th>
            <th>Absent</th>
            <th>Late</th>
            <th>Excused</th>
            <th>Total Days</th>
            <th>Attendance %</th>
          </tr>
        </thead>
        <tbody>
          {data.summary?.length === 0 ? (
            <tr><td colSpan={8} className="table-empty">No data found</td></tr>
          ) : (
            data.summary?.map((s, i) => (
              <tr key={i}>
                <td>{s.student?.firstName} {s.student?.lastName}</td>
                <td>{s.student?.studentId}</td>
                <td style={{ color: '#10b981', fontWeight: 600 }}>{s.present}</td>
                <td style={{ color: '#ef4444', fontWeight: 600 }}>{s.absent}</td>
                <td style={{ color: '#f59e0b', fontWeight: 600 }}>{s.late}</td>
                <td>{s.excused}</td>
                <td>{s.total}</td>
                <td>
                  <span className={`badge badge-${s.attendanceRate >= 75 ? 'success' : 'danger'}`}>
                    {s.attendanceRate}%
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const GradeReportView = ({ data }) => (
  <div className="page-card">
    <div className="page-card-header"><h3>Grade Report</h3></div>
    {data.subjectAverages?.length > 0 && (
      <div className="page-card-body" style={{ borderBottom: '1px solid var(--border)' }}>
        <h4 style={{ marginBottom: 12, fontSize: 14, color: 'var(--gray)' }}>Subject Averages</h4>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {data.subjectAverages.map((s) => (
            <div key={s._id} style={{ background: '#f8fafc', padding: '10px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{s._id}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)' }}>{s.avgMarks?.toFixed(1)}%</div>
              <div style={{ fontSize: 12, color: 'var(--gray)' }}>{s.count} records</div>
            </div>
          ))}
        </div>
      </div>
    )}
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Subject</th>
            <th>Exam Type</th>
            <th>Marks</th>
            <th>%</th>
            <th>Grade</th>
            <th>Term</th>
          </tr>
        </thead>
        <tbody>
          {data.grades?.length === 0 ? (
            <tr><td colSpan={7} className="table-empty">No data found</td></tr>
          ) : (
            data.grades?.map((g) => (
              <tr key={g._id}>
                <td>{g.student?.firstName} {g.student?.lastName}</td>
                <td>{g.subject}</td>
                <td>{g.examType}</td>
                <td>{g.marks}/{g.totalMarks}</td>
                <td>{g.percentage}%</td>
                <td><span className={`badge badge-${g.grade === 'F' ? 'danger' : 'success'}`}>{g.grade}</span></td>
                <td>{g.term}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const StudentReportView = ({ data }) => (
  <div className="page-card">
    <div className="page-card-header">
      <h3>Report Card — {data.student?.firstName} {data.student?.lastName}</h3>
      <span className="header-badge">Overall: {data.avgGrade}%</span>
    </div>
    <div className="page-card-body" style={{ borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
        <div style={{ background: '#d1fae5', padding: 12, borderRadius: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{data.attendance?.present}</div>
          <div style={{ fontSize: 12, color: 'var(--gray)' }}>Present</div>
        </div>
        <div style={{ background: '#fee2e2', padding: 12, borderRadius: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{data.attendance?.absent}</div>
          <div style={{ fontSize: 12, color: 'var(--gray)' }}>Absent</div>
        </div>
        <div style={{ background: '#dbeafe', padding: 12, borderRadius: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{data.attendance?.attendanceRate}%</div>
          <div style={{ fontSize: 12, color: 'var(--gray)' }}>Attendance Rate</div>
        </div>
        <div style={{ background: '#e0e7ff', padding: 12, borderRadius: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{data.avgGrade}%</div>
          <div style={{ fontSize: 12, color: 'var(--gray)' }}>Avg Grade</div>
        </div>
      </div>
    </div>
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr><th>Subject</th><th>Exam Type</th><th>Marks</th><th>%</th><th>Grade</th><th>Term</th></tr>
        </thead>
        <tbody>
          {data.grades?.map((g) => (
            <tr key={g._id}>
              <td>{g.subject}</td>
              <td>{g.examType}</td>
              <td>{g.marks}/{g.totalMarks}</td>
              <td>{g.percentage}%</td>
              <td><span className={`badge badge-${g.grade === 'F' ? 'danger' : 'success'}`}>{g.grade}</span></td>
              <td>{g.term}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default Reports;
