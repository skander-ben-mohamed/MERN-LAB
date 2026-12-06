import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// Session 7 Step 2: load GET /articles with loading and error states
export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/articles')
      .then((res) => setArticles(res.data))
      .catch(() => setError('Impossible de charger les articles (API hors ligne ?).'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.7rem', fontWeight: 'bold' }}>Catalogue des Articles ({articles.length})</h2>
        <Link to="/nouveau" className="btn-primary">+ Nouvel Article</Link>
      </div>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px' }}>{error}</p>}
      {!loading && !error && articles.length === 0 && <p style={{ color: '#64748b' }}>Aucun article pour le moment.</p>}

      <div className="card-grid">
        {articles.map((article) => (
          <div key={article._id} className="card">
            <div>
              <h3 style={{ fontSize: '1.2rem', margin: '10px 0 6px' }}>{article.title}</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Auteur : {article.author?.name}</p>
              <p style={{ marginTop: '10px', color: '#334155' }}>{article.content}</p>
            </div>
            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
              <Link to={`/articles/${article._id}`} style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
                Lire le detail &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
