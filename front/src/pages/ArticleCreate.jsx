import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TONES = ['Academic', 'Beginner-Friendly', 'Concise'];

// Session 7 Step 4 + Session 8 (guarded route) + Session 9 (Gemini draft)
export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [ton, setTon] = useState('Academic');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const navigate = useNavigate();

  // Session 9 Step 2A: the Axios interceptor adds the Bearer token automatically
  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Enter a title first.');
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Gemini assistant error.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) {
      setErreur('Veuillez remplir le titre et le contenu.');
      return;
    }
    try {
      setErreur('');
      await api.post('/articles', { title: titre, content: contenu });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Publication impossible.');
    }
  };

  const fieldStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' };
  const labelStyle = { display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' };

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Publier un Nouvel Article</h2>
      {erreur && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={labelStyle}>Titre</label>
          <input type="text" value={titre} onChange={(e) => setTitre(e.target.value)} style={fieldStyle} />
        </div>

        <div>
          <label style={labelStyle}>Ton de l'assistant IA</label>
          <select value={ton} onChange={(e) => setTon(e.target.value)} style={fieldStyle}>
            {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <button type="button" onClick={handleGenererIA} disabled={loadingAI}
          style={{ padding: '10px', borderRadius: '6px', border: 'none', background: '#7c3aed', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
          {loadingAI ? 'Generation...' : 'Generate Draft (Gemini)'}
        </button>

        <div>
          <label style={labelStyle}>Contenu</label>
          <textarea rows="6" value={contenu} onChange={(e) => setContenu(e.target.value)} style={fieldStyle} />
        </div>

        <button type="submit" className="btn-primary">Enregistrer sur Express</button>
      </form>
    </div>
  );
}
