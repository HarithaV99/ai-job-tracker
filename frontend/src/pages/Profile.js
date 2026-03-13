import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [resume, setResume]   = useState('');
  const [saved, setSaved]     = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    userAPI.profile().then(res => {
      if (res.data.hasResume) setResume('Resume already saved — paste new text to update');
    }).catch(() => {});
  }, []);

  const saveResume = async () => {
    if (!resume.trim()) return;
    setLoading(true);
    try {
      await userAPI.updateResume(resume);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { alert('Failed to save'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="page-header"><h1>👤 My Profile</h1></div>

      <div className="profile-grid">
        <div className="profile-card">
          <div className="profile-avatar">{user?.name?.[0]}</div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <div className="profile-badges">
            <span className="skill-chip">Java</span>
            <span className="skill-chip">Spring Boot</span>
            <span className="skill-chip">React</span>
            <span className="skill-chip">AWS</span>
            <span className="skill-chip">Microservices</span>
            <span className="skill-chip">Kafka</span>
            <span className="skill-chip">Docker</span>
          </div>
          <div className="profile-links">
            <a href="https://HarithaV99.github.io" target="_blank" rel="noreferrer" className="profile-link">🌐 Portfolio</a>
            <a href="https://github.com/HarithaV99" target="_blank" rel="noreferrer" className="profile-link">💻 GitHub</a>
            <a href="https://linkedin.com/in/harithaneha" target="_blank" rel="noreferrer" className="profile-link">🔗 LinkedIn</a>
          </div>
        </div>

        <div className="resume-card">
          <h3>📋 Resume Text for AI Analysis</h3>
          <p className="hint">Paste your resume text here. AI will use this to calculate match scores for every job you add.</p>
          <textarea rows={14} placeholder="Paste your full resume text here...
AI will use this to:
✓ Calculate match scores
✓ Find skill gaps
✓ Generate personalized cover letters"
            value={resume} onChange={e => setResume(e.target.value)} />
          <button className="btn-primary" onClick={saveResume} disabled={loading}>
            {loading ? 'Saving...' : saved ? '✓ Saved!' : '💾 Save Resume'}
          </button>
          {saved && <div className="alert alert-success">✅ Resume saved! AI will use this for future analysis.</div>}
        </div>
      </div>
    </div>
  );
}
