import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  APPLIED:      '#3b82f6',
  PHONE_SCREEN: '#8b5cf6',
  INTERVIEW:    '#f59e0b',
  TECHNICAL:    '#ec4899',
  OFFER:        '#10b981',
  REJECTED:     '#ef4444',
  WISHLIST:     '#64748b',
  WITHDRAWN:    '#94a3b8',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats]   = useState(null);
  const [apps, setApps]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([jobAPI.dashboard(), jobAPI.getAll()])
      .then(([statsRes, appsRes]) => {
        setStats(statsRes.data);
        setApps(appsRes.data.slice(0, 5));
      })
      .catch(() => {
        // Demo data
        setStats({ totalApplications: 12, applied: 7, interviews: 3, offers: 1, rejected: 4, wishlist: 2, averageMatchScore: 76.4 });
        setApps([
          { id:1, companyName:'State Farm',  jobTitle:'Full Stack Developer', status:'INTERVIEW', matchScore:88, appliedDate:'2025-03-01' },
          { id:2, companyName:'FedTec',      jobTitle:'Java Developer',       status:'APPLIED',   matchScore:92, appliedDate:'2025-03-05' },
          { id:3, companyName:'Wayfair',     jobTitle:'Software Engineer',    status:'APPLIED',   matchScore:74, appliedDate:'2025-03-08' },
          { id:4, companyName:'HubSpot',     jobTitle:'Full Stack Engineer',  status:'REJECTED',  matchScore:61, appliedDate:'2025-02-28' },
          { id:5, companyName:'Liberty Mutual',jobTitle:'Java Developer',     status:'WISHLIST',  matchScore:85, appliedDate:'2025-03-10' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const pieData = stats ? [
    { name: 'Applied',    value: stats.applied,    color: '#3b82f6' },
    { name: 'Interviews', value: stats.interviews,  color: '#f59e0b' },
    { name: 'Offers',     value: stats.offers,      color: '#10b981' },
    { name: 'Rejected',   value: stats.rejected,    color: '#ef4444' },
    { name: 'Wishlist',   value: stats.wishlist,    color: '#64748b' },
  ].filter(d => d.value > 0) : [];

  const barData = apps.map(a => ({
    name: a.companyName.length > 10 ? a.companyName.substring(0, 10) + '...' : a.companyName,
    score: a.matchScore || 0,
  }));

  if (loading) return <div className="loading-screen"><div className="spinner-lg"/><p>Loading dashboard...</p></div>;

  return (
    <div className="page">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Here's your job search overview</p>
        </div>
        <Link to="/applications/new" className="btn-primary">+ Add Application</Link>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {[
          { label: 'Total Applied',    value: stats?.totalApplications || 0, icon: '📋', color: 'blue'   },
          { label: 'Interviews',       value: stats?.interviews || 0,         icon: '🎤', color: 'yellow' },
          { label: 'Offers',           value: stats?.offers || 0,             icon: '🎉', color: 'green'  },
          { label: 'Avg Match Score',  value: `${stats?.averageMatchScore || 0}%`, icon: '🤖', color: 'purple' },
        ].map((card, i) => (
          <div className={`stat-card stat-${card.color}`} key={i}>
            <span className="stat-icon">{card.icon}</span>
            <div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="chart-card">
          <h3>Application Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="no-data">No applications yet</p>}
          <div className="legend">
            {pieData.map((d, i) => (
              <span key={i} className="legend-item">
                <span className="dot" style={{ background: d.color }}/>
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>AI Match Scores</h3>
          {barData.some(d => d.score > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Match Score']} />
                <Bar dataKey="score" fill="#C49A2A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="no-data">Add applications with JD to see AI scores</p>}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="section-card">
        <div className="section-header">
          <h3>Recent Applications</h3>
          <Link to="/applications" className="link-btn">View all →</Link>
        </div>
        <div className="app-list">
          {apps.map(app => (
            <Link to={`/applications/${app.id}`} className="app-row" key={app.id}>
              <div className="app-row-left">
                <div className="company-avatar">{app.companyName[0]}</div>
                <div>
                  <div className="app-title">{app.jobTitle}</div>
                  <div className="app-company">{app.companyName}</div>
                </div>
              </div>
              <div className="app-row-right">
                {app.matchScore && (
                  <span className="match-badge" style={{
                    background: app.matchScore >= 80 ? '#10b98122' : app.matchScore >= 60 ? '#f59e0b22' : '#ef444422',
                    color: app.matchScore >= 80 ? '#10b981' : app.matchScore >= 60 ? '#f59e0b' : '#ef4444'
                  }}>
                    🤖 {app.matchScore}%
                  </span>
                )}
                <span className="status-badge" style={{ background: STATUS_COLORS[app.status] + '22', color: STATUS_COLORS[app.status] }}>
                  {app.status?.replace('_', ' ')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
