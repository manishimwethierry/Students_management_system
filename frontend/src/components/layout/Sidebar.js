import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  MdDashboard, MdPeople, MdEventNote, MdGrade,
  MdBarChart, MdSupervisorAccount, MdLogout,
} from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: <MdDashboard />, label: 'Dashboard', section: 'MAIN' },
  { to: '/students', icon: <MdPeople />, label: 'Students', section: 'ACADEMIC' },
  { to: '/attendance', icon: <MdEventNote />, label: 'Attendance', section: 'ACADEMIC' },
  { to: '/grades', icon: <MdGrade />, label: 'Grades', section: 'ACADEMIC' },
  { to: '/reports', icon: <MdBarChart />, label: 'Reports', section: 'REPORTS' },
];

const adminItems = [
  { to: '/users', icon: <MdSupervisorAccount />, label: 'Users', section: 'ADMIN' },
];

const Sidebar = ({ isOpen }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const allItems = isAdmin ? [...navItems, ...adminItems] : navItems;
  const sections = [...new Set(allItems.map((i) => i.section))];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>🎓 SMS</h2>
        <span>Student Management System</span>
      </div>

      <nav className="sidebar-nav">
        {sections.map((section) => (
          <div key={section}>
            <div className="nav-section-title">{section}</div>
            {allItems
              .filter((item) => item.section === section)
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <MdLogout /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
