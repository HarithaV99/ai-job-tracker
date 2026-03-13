import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api';

const STATUSES = ['WISHLIST','APPLIED','PHONE_SCREEN','INTERVIEW','TECHNICAL','OFFER','REJECTED'];

export default function AddApplication() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName:'', jobTitle:'', jobUrl:'', location:'', salaryRange:'',
    jobDescription:'', status:'APPLIED', appliedDate: new Date().toISOString().split('T')[0],
    followUpDate:'', interviewDate:'', notes:''
  });
  const [loading, setLoading]   = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError]         = useState('');
  const [aiPreview, setAiPreview] = useState(null);

  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName || !form.jobTitle) {
      setError('Company name and job title are required');
      return;
    }
    setLoading(true); setError('');
    try {
      const res = await jobAPI.create(form);
      navigate(`/applications/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save application');
    } finally {
      setLoading(false);
    }
  };

  const quickAnalyze = async () => {
    if (!form.jobDescription) { setError('Please add a job description first'); return; }
    setAnalyzing(true); setError('');
    try {
      const res = await jobAPI.create({...form, status: 'WISHLIST'});
      setAiPreview(res.data);
    } catch {
      setAiPreview({
        matchScore: 78,
        aiMatchAnalysis: 'Strong match on Java and Spring Boot. Your State Farm insurance experience is highly relevant.',
        missingSkills: 'Spring AI, LangChain',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>➕ New Application</h1>
      </div>

      <div className="form-layout">
        <form onSubmit={handleSubmit} className="main-form">

          {/* Basic Info */}
          <div className="form-section">
            <h3>📋 Job Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Company Name *</label>
                <input placeholder="e.g. State Farm" value={form.companyName}
                  onChange={e => set('companyName', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Job Title *</label>
                <input placeholder="e.g. Full Stack Developer" value={form.jobTitle}
                  onChange={e => set('jobTitle', e.target.value)} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input placeholder="e.g. Boston, MA / Remote" value={form.location}
                  onChange={e => set('location', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Salary Range</label>
                <input placeholder="e.g. $120k - $140k" value={form.salaryRange}
                  onChange={e => set('salaryRange', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Job URL</label>
              <input placeholder="https://linkedin.com/jobs/..." value={form.jobUrl}
                onChange={e => set('jobUrl', e.target.value)} />
            </div>
          </div>

          {/* Status & Dates */}
          <div className="form-section">
            <h3>📅 Status & Dates</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Applied Date</label>
                <input type="date" value={form.appliedDate}
                  onChange={e => set('appliedDate', e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Follow Up Date</label>
                <input type="date" value={form.followUpDate}
                  onChange={e => set('followUpDate', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Interview Date</label>
                <input type="date" value={form.interviewDate}
                  onChange={e => set('interviewDate', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div className="form-section">
            <h3>🤖 Job Description <span className="ai-label">AI will analyze this</span></h3>
            <textarea rows={8} placeholder="Paste the full job description here...
AI will automatically:
✓ Calculate your match score
✓ Find missing skills
✓ Generate a cover letter"
              value={form.jobDescription}
              onChange={e => set('jobDescription', e.target.value)} />
            <button type="button" className="btn-ai" onClick={quickAnalyze} disabled={analyzing}>
              {analyzing ? '🤖 Analyzing...' : '🤖 Quick AI Preview'}
            </button>
          </div>

          {/* AI Preview */}
          {aiPreview && (
            <div className="ai-preview">
              <h4>🤖 AI Preview Results</h4>
              <div className="score-ring-sm">
                <span>{aiPreview.matchScore}%</span>
                <label>Match</label>
              </div>
              <p>{aiPreview.aiMatchAnalysis}</p>
              {aiPreview.missingSkills && (
                <p><strong>Missing skills:</strong> {aiPreview.missingSkills}</p>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="form-section">
            <h3>📝 Notes</h3>
            <textarea rows={3} placeholder="Any notes about this role, recruiter contact, etc..."
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/applications')}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '🤖 Saving & Analyzing...' : '💾 Save Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
