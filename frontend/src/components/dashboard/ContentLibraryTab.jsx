import { useState } from 'react';
import { getCatalogItems } from '../../data/contentData';

export default function ContentLibraryTab({ works, onOpenTopic }) {
  const [dashPillar, setDashPillar] = useState('awareness');
  const [search, setSearch] = useState('');

  const q = search.toLowerCase().trim();
  const allItems = getCatalogItems(dashPillar);
  const items = allItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !q || item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q));

  const norm = (s) => String(s || '').toLowerCase().trim();

  return (
    <section id="tab-catalog" className="dash-tab">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Master Content Library (3 PDFs)</h3>
          <input
            type="text"
            className="search-input"
            style={{ maxWidth: '260px' }}
            placeholder="Search catalog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ justifyContent: 'flex-start' }}>
          <button
            type="button"
            className={`tab-btn ${dashPillar === 'awareness' ? 'active' : ''}`}
            onClick={() => setDashPillar('awareness')}
          >
            Awareness (27)
          </button>
          <button
            type="button"
            className={`tab-btn ${dashPillar === 'education' ? 'active' : ''}`}
            onClick={() => setDashPillar('education')}
          >
            Education (51)
          </button>
          <button
            type="button"
            className={`tab-btn ${dashPillar === 'infotainment' ? 'active' : ''}`}
            onClick={() => setDashPillar('infotainment')}
          >
            Infotainment (80)
          </button>
        </div>

        <div className="catalog-grid">
          {items.map(({ item, idx }) => {
            const uploads = works.filter((w) => norm(w.topic) === norm(item.title));
            return (
              <div
                key={`${dashPillar}-${idx}`}
                className="catalog-item"
                onClick={() => onOpenTopic(dashPillar, item)}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <div className="catalog-item-num">{item.num}</div>
                  {uploads.length > 0 && (
                    <span className="badge badge-success" style={{ fontSize: '10.5px' }}>
                      &#128196; {uploads.length} Uploaded
                    </span>
                  )}
                </div>
                <div className="catalog-item-title">{item.title}</div>
                <div className="catalog-item-meta">{item.meta}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
