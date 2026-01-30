/**
 * Header Component
 * Navigation header with hospital logo and user menu
 */

import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import '../styles/header.css';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <h1 className="hospital-logo">🏥 OPD Token Engine</h1>
          <p className="hospital-tagline">Intelligent Token Management System</p>
        </div>

        <nav className="header-nav">
          <a href="/dashboard" className="nav-link">
            Dashboard
          </a>
          {user?.role === 'admin' && (
            <a href="/admin" className="nav-link">
              Admin
            </a>
          )}
          {user?.role === 'reception' && (
            <a href="/reception" className="nav-link">
              Reception
            </a>
          )}
          <a href="/doctors" className="nav-link">
            Doctors
          </a>
          <a href="/status" className="nav-link">
            Check Status
          </a>
        </nav>

        <div className="header-right">
          {user && (
            <>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
