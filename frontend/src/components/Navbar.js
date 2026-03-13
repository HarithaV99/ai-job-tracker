import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const [open, setOpen] = useState(false);

  const nav = [
    { to: '/',               label: '📊 Dashboard'   },
    { to: '/applications',   label: '💼 Applications' },
    { to: '/ai-analyzer',    label: '🤖 AI Analyzer'  },
    { to: '/profile',        label: '👤 Profile'      },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">
          <span className="brand-icon">🎯</span>
          <span className="brand-text">AI Job Tracker</span>
        </Link>
      </div>

      <div className={`nav-links ${open ? 'open' : ''}`}>
        {nav.map(n => (
          <Link key={n.to} to={n.to}
            className={`nav-link ${location.pathname === n.to ? 'active' : ''}`}
            onClick={() => setOpen(false)}>
            {n.label}
          </Link>
        ))}
      </div>

      <div className="nav-right">
        <span className="nav-user">Hi, {user?.name?.split(' ')[0]}! 👋</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
        <button className="hamburger" onClick={() => setOpen(!open)}>☰</button>
      </div>
    </nav>
  );
}
