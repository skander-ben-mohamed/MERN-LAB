import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Polytech Portal -- MERN S9</h1>
          <p style={{ fontSize: '0.8rem', color: '#93c5fd' }}>Redux JWT, Route Guards & Gemini AI</p>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <NavLink to="/" className="nav-link">Accueil</NavLink>
          <NavLink to="/articles" className="nav-link">Articles (API)</NavLink>
          <NavLink to="/nouveau" className="nav-link">+ Publier</NavLink>
          {user ? (
            <button onClick={handleLogout} className="nav-link" style={{ background: 'transparent', border: '1px solid #93c5fd', cursor: 'pointer', color: 'white' }}>
              Logout ({user.name})
            </button>
          ) : (
            <NavLink to="/login" className="nav-link">Login</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
