import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

// Creates an account through POST /api/users/register, then logs in directly
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      const res = await api.post('/users/register', { name, email, password });
      const { token, ...user } = res.data;
      dispatch(loginSuccess({ token, user }));
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Registration failed.');
    }
  };

  const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' };

  return (
    <div style={{ maxWidth: '420px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Créer un compte</h2>
      {erreur && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Nom</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Mot de passe (min. 6 caractères)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
        </div>
        <button type="submit" className="btn-primary">S'inscrire</button>
      </form>
      <p style={{ marginTop: '14px', fontSize: '0.9rem', color: '#475569' }}>
        Déjà inscrit ? <Link to="/login" style={{ color: '#2563eb', fontWeight: '600' }}>Se connecter</Link>
      </p>
    </div>
  );
}
