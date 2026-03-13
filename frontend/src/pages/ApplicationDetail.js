import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobAPI } from '../services/api';

const STATUS_COLORS = {
  APPLIED:'#3b82f6', PHONE_SCREEN:'#8b5cf6', INTERVIEW:'#f59e0b',
  TECHNICAL:'#ec4899', OFFER:'#10b981', REJECTED:'#ef4444',
  WISHLIST:'#64748b', WITHDRAWN:'#94a3b8'
};
const STATUSES = ['WISHLIST','APPLIED','PHONE_SCREEN','INTERVIEW','TECHNICAL','OFFER','REJECTED','WITHDRAWN'];

export default function ApplicationDetail() {
  const { id }  = useParams();
  const navigate = useNavigate();
  const [app, setApp]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('overview');
  const [copied, setCopied]   = useState(false);

  useEffect(() => {
    jobAPI.getById(id)
      .then(res => setApp(res.data))
      .catch(() => setApp({
        id, companyName:'State Farm', jobTitle:'Full Stack Developer',
        location:'Boston, MA', salaryRange:'$120k-$140k', status:'INTERVIEW',
        appliedDate:'2025-03-01', matchScore: 88,
        aiMatchAnalysis: 'Excellent match! Your Java, Spring Boot, and React experience aligns strongly with the requirements. Your insurance domain experience at State Farm is a major advantage for this role.',
        missingSkills: 'Spring AI, LangChain, Next.js',
        aiCoverLetter: `Dear Hiring Manager,\n\nI am excited to apply for the Full Stack Developer position. With 3+ years of experience building enterprise insurance applications at State Farm using Java, Spring Boot, Microservices, and React, I am confident I can contribute meaningfully to your team.\n\nThroughout my career I have designed scalable REST APIs, implemented event-driven architectures, and deployed cloud-native solutions on AWS. My deep understanding of insurance workflows makes me uniquely positioned for this role.\n\nI would love the opportunity to discuss how my skills align with your needs.\n\nWarm regards,\nHaritha Vankayalapati`,
        jobDescription: 'Java Full Stack Developer with Spring Boot, React, Microservices, and AWS experience.',
        notes: 'Recruiter reached out on LinkedIn. Interview scheduled for next week.',
      }))
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status) => {
    try {
      const res = await jobAPI.updateStatus(id, status);
      setApp(res.data);
    } catch { alert('Update failed'); }
  };

  const copyLetter = () => {
    navigator.clipboard.writeText(app.aiCoverLetter || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await jobAPI.delete(id);
      navigate('/applications');
    } catch { alert('Delete failed'); }
  };

  const scoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : '#ef4444';

  if (loading) return <div className="loading-screen"><div className="spinner-lg"/></div>;
  if (!app)    return <div className="page"><p>Application not found</p></div>;

  return (
    <div className="page">
      {/* Header */}
      <div className="detail-header">
        <div className="detail-header-left">
          <Link to="/applications" className="back-btn">← Back</Link>
          <div className="company-avatar xl">{app.companyName[0]}</div>
          <div>
            <h1>{app.companyName}</h1>
            <p className="detail-subtitle">{app.jobTitle}</p>
            <div className="detail-tags">
              {app.location    && <span className="tag">📍 {app.location}</span>}
              {app.salaryRange && <span className="tag">💰 {app.salaryRange}</span>}
              {app.appliedDate && <span className="tag">📅 Applied {new Date(app.appliedDate).toLocaleDateString()}</span>}
              {app.jobUrl      && <a href={app.jobUrl} target="_blank" rel="noreferrer" className="tag link-tag">🔗 Job Link</a>}
            </div>
          </div>
        </div>
        <div className="detail-header-right">
          {app.matchScore != null && (
            <div className="score-ring" style={{ '--score-color': scoreColor(app.matchScore) }}>
              <span className="score-number">{app.matchScore}%</span>
              <span className="score-label">AI Match</span>
            </div>
          )}
          <button className="btn-danger-sm" onClick={handleDelete}>🗑️ Delete</button>
        </div>
      </div>

      {/* Status Pipeline */}
      <div className="status-pipeline">
        {STATUSES.slice(0, 7).map(s => (
          <button key={s}
            className={`pipeline-step ${app.status === s ? 'active' : ''}`}
            style={app.status === s ? { background: STATUS_COLORS[s], color: '#fff', borderColor: STATUS_COLORS[s] } : {}}
            onClick={() => updateStatus(s)}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['overview','ai-analysis','cover-letter','job-description'].map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}>
            {t === 'overview' ? '📋 Overview' : t === 'ai-analysis' ? '🤖 AI Analysis' :
             t === 'cover-letter' ? '📝 Cover Letter' : '📄 Job Description'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {tab === 'overview' && (
          <div className="overview-grid">
            <div className="info-card">
              <h4>Application Info</h4>
              <div className="info-row"><span>Status</span>
                <span className="status-badge" style={{ background: STATUS_COLORS[app.status]+'22', color: STATUS_COLORS[app.status] }}>
                  {app.status?.replace('_', ' ')}
                </span>
              </div>
              {app.appliedDate  && <div className="info-row"><span>Applied</span><span>{new Date(app.appliedDate).toLocaleDateString()}</span></div>}
              {app.followUpDate && <div className="info-row"><span>Follow Up</span><span>{new Date(app.followUpDate).toLocaleDateString()}</span></div>}
              {app.interviewDate && <div className="info-row"><span>Interview</span><span style={{color:'#f59e0b', fontWeight:600}}>{new Date(app.interviewDate).toLocaleDateString()}</span></div>}
            </div>
            {app.notes && (
              <div className="info-card">
                <h4>📝 Notes</h4>
                <p style={{color:'#475569', lineHeight:1.6}}>{app.notes}</p>
              </div>
            )}
            {app.missingSkills && (
              <div className="info-card">
                <h4>⚠️ Missing Skills to Learn</h4>
                <div className="skills-list">
                  {app.missingSkills.split(',').map((s,i) => (
                    <span key={i} className="skill-chip missing">{s.trim()}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'ai-analysis' && (
          <div className="ai-analysis-card">
            <div className="ai-score-header">
              <div className="score-ring xl" style={{ '--score-color': scoreColor(app.matchScore || 0) }}>
                <span className="score-number">{app.matchScore || '--'}%</span>
                <span className="score-label">Match Score</span>
              </div>
              <div className="ai-analysis-text">
                <h4>🤖 AI Analysis</h4>
                <p>{app.aiMatchAnalysis || 'Add a job description to get AI analysis'}</p>
              </div>
            </div>
            {app.missingSkills && (
              <div className="missing-skills-box">
                <h4>Skills to Develop</h4>
                <div className="skills-list">
                  {app.missingSkills.split(',').map((s,i) => (
                    <span key={i} className="skill-chip missing">{s.trim()}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'cover-letter' && (
          <div className="cover-letter-card">
            <div className="cover-letter-header">
              <h4>🤖 AI-Generated Cover Letter</h4>
              <button className="btn-copy" onClick={copyLetter}>
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
            <pre className="cover-letter-text">
              {app.aiCoverLetter || 'Add a job description to generate a cover letter'}
            </pre>
          </div>
        )}

        {tab === 'job-description' && (
          <div className="jd-card">
            <h4>📄 Job Description</h4>
            <pre className="jd-text">{app.jobDescription || 'No job description added'}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
