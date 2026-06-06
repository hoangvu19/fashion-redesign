import { useEffect, useState } from 'react';
import { products } from '../data/catalog';
import { buildStore, loadStore, query as vectorQuery } from '../lib/vectorStore';

export function SemanticSearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<typeof products>([]);

  useEffect(() => {
    // ensure store exists
    const s = loadStore();
    if (!s) buildStore(products);
  }, []);

  function run() {
    if (!q.trim()) return setResults([]);
    const res = vectorQuery(q, products, 8);
    setResults(res);
  }

  return (
    <div className="semantic-search content-section">
      <h3>Tìm kiếm ngữ nghĩa (demo)</h3>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm: đồ mặc ở nhà thoải mái" />
        <button className="primary-button" onClick={run}>Tìm</button>
      </div>

      <div className="product-grid">
        {results.map((r) => (
          <div key={r.id} className="product-card">
            <img src={r.image} alt={r.name} className="product-image" />
            <div className="product-body">
              <h4>{r.name}</h4>
              <p className="product-category">{r.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SemanticSearch;
