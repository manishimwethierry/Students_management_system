import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { MdPeople, MdClass, MdCheckCircle, MdCancel, MdTrendingUp } from 'react-icons/md';
import StatCard from '../components/common/StatCard';
import api from '../services/api';
import './Dashboard.css';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard')
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const genderChartData = {
    labels: stats?.studentsByGender?.map((g) => g._id) || [],
    datasets: [{
      data: stats?.studentsByGender?.map((g) => g.count) || [],
      backgroundColor: ['#4f46e5', '#06b6d4', '#10b981'],
      borderWidth: 0,
    }],
  };

  const gradeChartData = {
    labels: stats?.gradeDistribution?.map((g) => g._id) || [],
    datasets: [{
      label: 'Students',
      data: stats?.gradeDistribution?.map((g) => g.count) || [],
      backgroundColor: ['#10b981', '#4f46e5', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'],
      borderRadius: 6,
    }],
  };

  const classChartData = {
    labels: stats?.studentsByClass?.map((c) => `Class ${c._id}`) || [],
    datasets: [{
      label: 'Students',
      data: stats?.studentsByClass?.map((c) => c.count) || [],
      backgroundColor: '#4f46e5',
      borderRadius: 6,
    }],
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2>Overview</h2>
        <p>Welcome to the Student Management System</p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          icon={<MdPeople />}
          color="primary"
          subtitle="Active students"
        />
        <StatCard
          title="Total Classes"
          value={stats?.totalClasses || 0}
          icon={<MdClass />}
          color="info"
          subtitle="Active classes"
        />
        <StatCard
          title="Present Today"
          value={stats?.presentToday || 0}
          icon={<MdCheckCircle />}
          color="success"
          subtitle="Attendance today"
        />
        <StatCard
          title="Absent Today"
          value={stats?.absentToday || 0}
          icon={<MdCancel />}
          color="danger"
          subtitle="Absent today"
        />
        <StatCard
          title="Avg Grade"
          value={`${stats?.avgGrade || 0}%`}
          icon={<MdTrendingUp />}
          color="warning"
          subtitle="Overall performance"
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Students by Gender</h3>
          <div className="chart-container chart-container--sm">
            <Doughnut
              data={genderChartData}
              options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }}
            />
          </div>
        </div>

        <div className="chart-card">
          <h3>Grade Distribution</h3>
          <div className="chart-container">
            <Bar
              data={gradeChartData}
              options={{
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          </div>
        </div>

        <div className="chart-card chart-card--wide">
          <h3>Students by Class</h3>
          <div className="chart-container">
            <Bar
              data={classChartData}
              options={{
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
