import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  // Session 7 Step 3: read :id from the URL
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [erreur, setErreur] = useState('');

  // Session 9 Step 2B: Gemini summary panel (structured JSON)
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    api
      .get(`/articles/${id}`)
      .then((res) => setArticle(res.data))
      .catch((err) => setErreur(err.response?.data?.message || 'Article introuvable.'));
  }, [id]);

  const handleResumer = async () => {
    try {
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.title, contenu: article.content });
      setSynthese(res.data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Résumé IA indisponible.');
    } finally {
      setLoadingAI(false);
    }
  };

  if (!article) {
    return (
      <div style={{ background: '#fef2f2', padding: '20px', borderRadius: '8px', color: '#b91c1c' }}>
        <h3>{erreur || 'Chargement...'}</h3>
        <Link to="/articles" style={{ color: '#2563eb', display: 'inline-block', marginTop: '10px' }}>&larr; Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.title}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.author?.name}</strong> &bull; ID #{article._id}</p>
      <p style={{ lineHeight: 1.7, color: '#1e293b' }}>{article.content}</p>

      <div style={{ marginTop: '22px' }}>
        <button type="button" onClick={handleResumer} disabled={loadingAI} className="btn-primary">
          {loadingAI ? 'Analyse...' : 'Résumer en 3 points (Gemini)'}
        </button>
        {erreur && <p style={{ marginTop: '10px', color: '#b91c1c' }}>{erreur}</p>}
        {synthese && (
          <div style={{ marginTop: '14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '14px' }}>
            <strong>Temps de lecture estimé : {synthese.tempsLecture} min</strong>
            <ul style={{ paddingLeft: '20px', marginTop: '8px', lineHeight: 1.7 }}>
              {synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
        <Link to="/articles" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>&larr; Retour a la liste</Link>
      </div>
    </article>
  );
}
