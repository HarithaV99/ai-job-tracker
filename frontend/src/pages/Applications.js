import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { jobAPI } from '../services/api';

const STATUS_COLORS = {
  APPLIED:'#3b82f6', PHONE_SCREEN:'#8b5cf6', INTERVIEW:'#f59e0b',
  TECHNICAL:'#ec4899', OFFER:'#10b981', REJECTED:'#ef4444',
  WISHLIST:'#64748b', WITHDRAWN:'#94a3b8'
};

const STATUSES = ['ALL','WISHLIST','APPLIED','PHONE_SCREEN','INTERVIEW','TECHNICAL','OFFER','REJECTED'];

export default function Applications() {
  const [apps, setApps]       = useState([]);
  const [filter, setFilter]   = useState('ALL');
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobAPI.getAll()
      .then(res => setApps(res.data))
      .catch(() => setApps([
        { id:1, companyName:'State Farm',    jobTitle:'Full Stack Developer',  status:'INTERVIEW',   matchScore:88, location:'Boston, MA',    salaryRange:'$120k-$140k', appliedDate:'2025-03-01' },
        { id:2, companyName:'FedTec',        jobTitle:'Java Developer',         status:'APPLIED',     matchScore:92, location:'Vienna, VA',    salaryRange:'$100k-$120k', appliedDate:'2025-03-05' },
        { id:3, companyName:'Wayfair',       jobTitle:'Software Engineer',      status:'APPLIED',     matchScore:74, location:'Boston, MA',    salaryRange:'$130k-$150k', appliedDate:'2025-03-08' },
        { id:4, companyName:'HubSpot',       jobTitle:'Full Stack Engineer',    status:'REJECTED',    matchScore:61, location:'Cambridge, MA', salaryRange:'$125k-$145k', appliedDate:'2025-02-28' },
        { id:5, companyName:'Liberty Mutual',jobTitle:'Java Developer',         status:'WISHLIST',    matchScore:85, location:'Boston, MA',    salaryRange:'$115k-$135k', appliedDate:'2025-03-10' },
        { id:6, companyName:'Fidelity',      jobTitle:'Backend Engineer',       status:'PHONE_SCREEN',matchScore:79, location:'Boston, MA',    salaryRange:'$110k-$130k', appliedDate:'2025-03-03' },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = apps.filter(a => {
    const matchFilter = filter === 'ALL' || a.status === filter;
    const matchSearch = !search ||
      a.companyName.toLowerCase().includes(search.toLowerCase()) ||
      a.jobTitle.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Delete this application?')) return;
    try {
      await jobAPI.delete(id);
      setApps(apps.filter(a => a.id !== id));
    } catch { alert('Delete failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner-lg"/></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Applications <span className="count-badge">{apps.length}</span></h1>
        <Link to="/applications/new" className="btn-primary">+ New Application</Link>
      </div>

      {/* Filters */}
      <div className="filters-row">
        <input className="search-input" placeholder="🔍 Search company or role..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <div className="filter-tabs">
          {STATUSES.map(s => (
            <button key={s} className={`filter-tab ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}>
              {s.replace('_', ' ')}
              {s !== 'ALL' && <span className="tab-count">{apps.filter(a => a.status === s).length}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <h3>No applications found</h3>
          <Link to="/applications/new" className="btn-primary">Add your first application</Link>
        </div>
      ) : (
        <div className="app-grid">
          {filtered.map(app => (
            <Link to={`/applications/${app.id}`} className="app-card" key={app.id}>
              <div className="app-card-header">
                <div className="company-avatar large">{app.companyName[0]}</div>
                <div className="app-card-meta">
                  <h3>{app.companyName}</h3>
                  <p>{app.jobTitle}</p>
                </div>
                <button className="btn-delete" onClick={(e) => handleDelete(app.id, e)}>✕</button>
              </div>

              <div className="app-card-body">
                {app.location   && <span className="tag">📍 {app.location}</span>}
                {app.salaryRange && <span className="tag">💰 {app.salaryRange}</span>}
                {app.appliedDate && <span className="tag">📅 {new Date(app.appliedDate).toLocaleDateString()}</span>}
              </div>

              <div className="app-card-footer">
                {app.matchScore != null && (
                  <span className="match-badge" style={{
                    background: app.matchScore >= 80 ? '#10b98122' : '#f59e0b22',
                    color: app.matchScore >= 80 ? '#10b981' : '#f59e0b'
                  }}>🤖 {app.matchScore}% match</span>
                )}
                <span className="status-badge" style={{
                  background: STATUS_COLORS[app.status] + '22',
                  color: STATUS_COLORS[app.status]
                }}>{app.status?.replace('_', ' ')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
