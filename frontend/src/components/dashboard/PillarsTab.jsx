import { useState } from 'react';
import StatusBadge from '../StatusBadge';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../../data/contentData';
import { downloadDataUrl, parseYouTubeUrl } from '../../utils/helpers';

function getTopicsForPillar(pillar) {
  return pillar === 'Educational Categories'
    ? EDUCATION_CATEGORIES.map((c) => c.title)
    : pillar === 'Infotainment'
      ? INFOTAINMENT_TOPICS
      : AWARENESS_TOPICS;
}

function getTopicOrderMap(pillar) {
  const list = getTopicsForPillar(pillar);
  const map = new Map();
  list.forEach((t, idx) => map.set(t.toLowerCase().trim(), idx));
  return map;
}

const PILLAR_META = [
  { key: 'Awareness Content', num: 'Pillar 01', sub: '27 Core Topics' },
  { key: 'Educational Categories', num: 'Pillar 02', sub: '51 Categories' },
  { key: 'Infotainment', num: 'Pillar 03', sub: '80 Series • 1,200 Episodes • 60 Hrs' }
];

export default function PillarsTab({
  works,
  currentUser,
  activePillarView,
  onSelectPillar,
  onUploadHere,
  onViewWorkFile,
  onAttachPdf,
  onEditWork,
  onDeleteWork
}) {
  const [search, setSearch] = useState('');
  const [showAllMissing, setShowAllMissing] = useState(false);
  const q = search.toLowerCase().trim();

  const normalizeTopic = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const pillarTopicList = getTopicsForPillar(activePillarView);
  const orderMap = getTopicOrderMap(activePillarView);
  const coveredSet = new Set(
    works
      .filter((w) => w.pillar === activePillarView)
      .map((w) => normalizeTopic(w.topic))
      .filter(Boolean)
  );
  const missingTopics = pillarTopicList
    .map((title, idx) => ({ num: String(idx + 1).padStart(2, '0'), title }))
    .filter((t) => !coveredSet.has(normalizeTopic(t.title)));

  const items = works
    .filter(
      (w) =>
        w.pillar === activePillarView &&
        (!q ||
          w.title.toLowerCase().includes(q) ||
          w.topic.toLowerCase().includes(q) ||
          w.ownerName.toLowerCase().includes(q) ||
          (w.fileName || '').toLowerCase().includes(q))
    )
    .sort((a, b) => {
      const idxA = orderMap.get(String(a.topic || '').toLowerCase().trim());
      const idxB = orderMap.get(String(b.topic || '').toLowerCase().trim());
      const posA = idxA !== undefined ? idxA : Number.MAX_SAFE_INTEGER;
      const posB = idxB !== undefined ? idxB : Number.MAX_SAFE_INTEGER;
      if (posA !== posB) return posA - posB;
      return String(a.title || '').localeCompare(String(b.title || ''), undefined, {
        numeric: true,
        sensitivity: 'base'
      });
    });

  return (
    <section id="tab-pillars" className="dash-tab">
      <div className="pillar-grid" style={{ marginBottom: '22px' }}>
        {PILLAR_META.map((p) => {
          const list = works.filter((w) => w.pillar === p.key);
          const approved = list.filter((w) => w.status === 'Approved').length;
          const pending = list.filter((w) => w.status === 'Pending').length;
          const isActive = activePillarView === p.key;

          return (
            <div
              key={p.key}
              className="pillar-card"
              onClick={() => onSelectPillar(p.key)}
              style={{
                cursor: 'pointer',
                ...(isActive
                  ? {
                      border: '2px solid var(--gold)',
                      boxShadow: 'var(--shadow-md)',
                      background: 'linear-gradient(180deg,var(--gold-pale) 0%,var(--white) 48%)'
                    }
                  : {})
              }}
            >
              <div className="pillar-body" style={{ padding: '20px 22px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '6px'
                  }}
                >
                  <span className="pillar-num" style={{ margin: 0 }}>
                    {p.num}
                  </span>
                  {isActive && <span className="badge badge-gold">Selected</span>}
                </div>
                <h3 style={{ fontSize: '20px', marginBottom: '6px' }}>{p.key}</h3>
                <p style={{ fontSize: '12.5px', marginBottom: '14px' }}>{p.sub}</p>
                <div className="pillar-meta" style={{ paddingTop: '12px' }}>
                  <span className="badge badge-navy">{list.length} Uploads</span>
                  <span className="badge badge-success">{approved} Approved</span>
                  <span className="badge badge-warning">{pending} Pending</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">{activePillarView} — Uploaded PDFs &amp; Deliverables</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Click any of the 3 pillar cards above to switch categories.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="search-input"
              style={{ maxWidth: '220px' }}
              placeholder="Search in pillar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onUploadHere(activePillarView)}>
              + Upload Here
            </button>
          </div>
        </div>

        {missingTopics.length > 0 && missingTopics.length < pillarTopicList.length && (
          <div
            style={{
              background: '#FFFDF7',
              border: '1px solid #EBD399',
              borderLeft: '4px solid var(--gold)',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '16px'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ fontSize: '13px', color: 'var(--navy)', fontWeight: 600 }}>
                Missing {missingTopics.length === 1 ? 'Topic' : 'Topics'}:{' '}
                <span style={{ color: '#B45309' }}>
                  {missingTopics.length} of {pillarTopicList.length} not yet uploaded
                </span>
              </div>
              {missingTopics.length > 5 && (
                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm"
                  style={{ padding: '2px 10px', fontSize: '11.5px' }}
                  onClick={() => setShowAllMissing((prev) => !prev)}
                >
                  {showAllMissing ? 'Hide List' : 'Show Missing Topics'}
                </button>
              )}
            </div>
            {(missingTopics.length <= 5 || showAllMissing) && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                {missingTopics.map((mt) => (
                  <button
                    key={mt.title}
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    style={{ background: '#fff', fontSize: '12px' }}
                    onClick={() => onUploadHere(activePillarView, mt.title)}
                    title={`Click to upload ${mt.title}`}
                  >
                    + {mt.num}. {mt.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div>
          {!items.length ? (
            <div
              style={{
                padding: '28px',
                textAlign: 'center',
                background: '#F8FAFC',
                border: '1px dashed var(--border)',
                borderRadius: '10px',
                color: 'var(--muted)'
              }}
            >
              No uploads found in <strong>{activePillarView}</strong> yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {items.map((w) => (
                <div
                  key={w.id}
                  style={{
                    background: 'var(--white)',
                    border: '1px solid var(--border)',
                    borderLeft: '4px solid var(--gold)',
                    borderRadius: '10px',
                    padding: '16px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '4px'
                      }}
                    >
                      <strong style={{ fontSize: '15.5px', color: 'var(--navy)' }}>{w.title}</strong>
                      <StatusBadge status={w.status} />
                    </div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--muted)',
                        marginBottom: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap'
                      }}
                    >
                      {w.personPhoto && (
                        <img
                          src={w.personPhoto}
                          alt={w.selectedPerson || 'Selected person'}
                          style={{
                            width: '54px',
                            height: '54px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            padding: '2px',
                            background: '#fff',
                            border: '2px solid var(--gold)',
                            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.16)'
                          }}
                        />
                      )}
                      <span>
                        Topic: <strong>{w.topic}</strong>
                        {w.selectedPerson && (
                          <>
                            {' '}
                            &bull; Person: <strong>{w.selectedPerson}</strong>
                          </>
                        )}{' '}
                        &bull; Uploaded by <strong>{w.ownerName}</strong> &bull; {w.date}
                      </span>
                      {w.youtubeChannel && (
                        <a
                          href={w.youtubeChannel}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: '#DC2626', fontWeight: 600, textDecoration: 'underline' }}
                        >
                          YouTube Channel
                        </a>
                      )}
                    </div>
                    {w.notes && (
                      <div style={{ fontSize: '13px', color: 'var(--slate)', marginBottom: '6px' }}>{w.notes}</div>
                    )}
                    {w.feedback && (
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--navy)',
                          background: 'var(--gold-pale)',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          display: 'inline-block'
                        }}
                      >
                        <strong>Admin Note:</strong> {w.feedback}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {w.fileName ? (
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        onClick={() => (w.fileData || w.videoUrl || w.hasFile ? onViewWorkFile(w) : onAttachPdf(w))}
                        title={w.fileData || w.videoUrl || w.hasFile ? 'Open Preview' : 'Attach & View PDF'}
                      >
                        <span>
                          {w.fileData?.startsWith('data:video/') ||
                          /\.(mp4|webm|mov|m4v|avi|mkv)(\?|$)/i.test(w.fileName || w.videoUrl || '')
                            ? '\u{1F3AC} Watch Video'
                            : w.fileData || w.videoUrl || w.hasFile
                              ? '\u{1F4C4} View PDF'
                              : '\u{1F4C4} Attach & View PDF'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        onClick={() => onAttachPdf(w)}
                        title="Attach & View PDF"
                      >
                        <span>&#128196; View / Attach PDF</span>
                      </button>
                    )}
                    {w.fileData && (
                      <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        onClick={() => downloadDataUrl(w.fileData, w.fileName || 'deliverable')}
                      >
                        Download
                      </button>
                    )}
                    {w.link && (
                      <>
                        {parseYouTubeUrl(w.link)?.embedUrl && !w.fileData && (
                          <button
                            type="button"
                            className="btn btn-navy btn-sm"
                            onClick={() => onViewWorkFile(w)}
                          >
                            Watch Video
                          </button>
                        )}
                        <a href={w.link} target="_blank" rel="noreferrer" className="btn btn-outline-dark btn-sm">
                          Open Link
                        </a>
                      </>
                    )}
                    {(w.ownerId === currentUser?.id ||
                      currentUser?.role === 'Admin' ||
                      currentUser?.role === 'Member') && (
                      <>
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm"
                          onClick={() => onEditWork(w)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => onDeleteWork(w.id)}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
