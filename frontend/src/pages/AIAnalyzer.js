import React, { useState } from 'react';
import { userAPI } from '../services/api';

export default function AIAnalyzer() {
  const [jd, setJd]           = useState('');
  const [resume, setResume]   = useState('');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const analyze = async () => {
    if (!jd.trim()) { setError('Please paste a job description'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await userAPI.analyzeJob({ jobDescription: jd, resumeText: resume });
      setResult(res.data);
    } catch {
      // Demo result
      setResult({
        matchScore: 82,
        matchAnalysis: 'Strong match! Your Java, Spring Boot, and Microservices experience aligns well. Your State Farm insurance domain experience is a significant advantage. React frontend skills match the requirements.',
        missingSkills: 'Spring AI, LangChain, Next.js',
        recommendations: '1. Add specific metrics to your bullet points (e.g., reduced API response time by 40%). 2. Mention Apache Kafka experience prominently. 3. Add Spring AI to your skills section as "currently learning".',
        coverLetter: `Dear Hiring Manager,\n\nI am excited to apply for this position. With 3+ years building enterprise applications at State Farm using Java, Spring Boot, Microservices, and React, I am confident I can contribute meaningfully from day one.\n\nMy experience building high-availability insurance platforms, implementing event-driven architectures with Kafka, and deploying containerized applications on AWS directly matches your requirements.\n\nI would love to discuss how my skills align with your needs.\n\nWarm regards,\nHaritha Vankayalapati\nharithavankayalapati09@gmail.com | HarithaV99.github.io`
      });
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="page">
      <div className="page-header">
        <h1>🤖 AI Job Analyzer</h1>
        <p className="page-subtitle">Paste a job description to instantly get your match score, missing skills, and a custom cover letter</p>
      </div>

      <div className="analyzer-layout">
        <div className="analyzer-inputs">
          <div className="form-section">
            <h3>📄 Job Description *</h3>
            <textarea rows={10} placeholder="Paste the full job description here..."
              value={jd} onChange={e => setJd(e.target.value)} />
          </div>
          <div className="form-section">
            <h3>📋 Your Resume Text <span className="optional">(optional — uses saved resume)</span></h3>
            <textarea rows={8} placeholder="Paste your resume text here for more accurate analysis..."
              value={resume} onChange={e => setResume(e.target.value)} />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button className="btn-primary btn-analyze" onClick={analyze} disabled={loading}>
            {loading ? '🤖 Analyzing your profile...' : '🚀 Analyze Now'}
          </button>
        </div>

        {result && (
          <div className="analyzer-results">
            <div className="result-score-card">
              <div className="score-ring xl" style={{ '--score-color': scoreColor(result.matchScore) }}>
                <span className="score-number">{result.matchScore}%</span>
                <span className="score-label">Match</span>
              </div>
              <div>
                <h3>AI Analysis</h3>
                <p>{result.matchAnalysis}</p>
              </div>
            </div>

            {result.missingSkills && (
              <div className="result-section">
                <h4>⚠️ Missing Skills</h4>
                <div className="skills-list">
                  {result.missingSkills.split(',').map((s,i) => (
                    <span key={i} className="skill-chip missing">{s.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {result.recommendations && (
              <div className="result-section">
                <h4>💡 Recommendations</h4>
                <p style={{lineHeight:1.7, color:'#475569'}}>{result.recommendations}</p>
              </div>
            )}

            {result.coverLetter && (
              <div className="result-section">
                <div className="result-section-header">
                  <h4>📝 Generated Cover Letter</h4>
                  <button className="btn-copy" onClick={() => navigator.clipboard.writeText(result.coverLetter)}>
                    📋 Copy
                  </button>
                </div>
                <pre className="cover-letter-text">{result.coverLetter}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
