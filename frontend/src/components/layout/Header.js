import React from 'react';
import { useLocation } from 'react-router-dom';
import { MdMenu } from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/attendance': 'Attendance',
  '/grades': 'Grades',
  '/reports': 'Reports',
  '/users': 'User Management',
};

const Header = ({ onMenuClick }) => {
  const location = useLocation();
  const { user } = useAuth();

  const title = Object.entries(pageTitles).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'Student Management System';

  return (
    <header className="header">
      <button className="header-menu-btn" onClick={onMenuClick} aria-label="Toggle sidebar">
        <MdMenu size={22} />
      </button>
      <h1 className="header-title">{title}</h1>
      <span className="header-badge">{user?.role?.toUpperCase()}</span>
    </header>
  );
};

export default Header;
