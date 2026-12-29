import { useState } from 'react';
import StatusBadge from '../StatusBadge';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../../data/contentData';

const PENDING_PILLARS = [
  {
    key: 'Infotainment',
    num: 'Pillar 03',
    label: 'Infotainment',
    topics: INFOTAINMENT_TOPICS,
    sub: '80 Series • 1,200 Episodes • 60 Hrs'
  },
  {
    key: 'Awareness Content',
    num: 'Pillar 01',
    label: 'Awareness Content',
    topics: AWARENESS_TOPICS,
    sub: '27 Core Topics'
  },
  {
    key: 'Educational Categories',
    num: 'Pillar 02',
    label: 'Educational Categories',
    topics: EDUCATION_CATEGORIES.map((c) => c.title),
    sub: '51 Categories'
  }
];

export default function PendingTab({
  works,
  currentUser,
  onViewWorkFile,
  onUpdateStatusInline,
  onEditWork,
  onDeleteWork,
  onUploadMissing
}) {
  const [selectedPillarKey, setSelectedPillarKey] = useState(null);

  const isAdmin = currentUser?.role === 'Admin';
  const canModify = (w) =>
    w.ownerId === currentUser?.id ||
    currentUser?.role === 'Admin' ||
    currentUser?.role === 'Member';

  const activePillar = PENDING_PILLARS.find((p) => p.key === selectedPillarKey) || null;
  const activeWorks = activePillar
    ? works.filter((w) => w.pillar === activePillar.key && (w.status === 'Pending' || w.status === 'Revision'))
    : [];

  return (
    <section id="tab-pending" className="dash-tab">
      <div className="pillar-grid" style={{ marginBottom: '22px' }}>
        {PENDING_PILLARS.map((p) => {
          const isSelected = selectedPillarKey === p.key;
          return (
            <div
              key={p.key}
              className="pillar-card"
              onClick={() => setSelectedPillarKey(p.key)}
              style={{
                cursor: 'pointer',
                ...(isSelected
                  ? {
                      border: '2px solid var(--gold)',
                      boxShadow: 'var(--shadow-md)',
                      background: 'linear-gradient(180deg, var(--gold-pale) 0%, var(--white) 48%)'
                    }
                  : {})
              }}
            >
              <div className="pillar-body" style={{ padding: '22px 24px' }}>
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
                  {isSelected && <span className="badge badge-gold">Selected</span>}
                </div>
                <h3 style={{ fontSize: '21px', marginBottom: '6px' }}>{p.label}</h3>
                <p style={{ fontSize: '12.5px', marginBottom: '14px' }}>{p.sub}</p>
                <div className="pillar-meta" style={{ paddingTop: '12px' }}>
                  <span className="badge badge-warning">50% Complete</span>
                  <span style={{ fontSize: '12px', color: 'var(--navy)', fontWeight: 600 }}>
                    Click to view status &rarr;
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activePillar ? (
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 className="card-title">{activePillar.label} — Pending Status</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
                Current outreach and production status for {activePillar.label}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={() => setSelectedPillarKey(null)}
            >
              Close
            </button>
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF7 0%, #FFF7E6 100%)',
              border: '1px solid #EBD399',
              borderLeft: '5px solid var(--gold)',
              borderRadius: '12px',
              padding: '24px 26px',
              marginBottom: activeWorks.length ? '20px' : 0
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '14px'
              }}
            >
              <div>
                <div
                  className="serif"
                  style={{ fontSize: '24px', fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}
                >
                  50% of the work complete
                </div>
                <div style={{ fontSize: '15px', color: '#8A6111', fontWeight: 600 }}>
                  Waiting to reach out the professionals
                </div>
              </div>
              <span
                className="badge badge-gold"
                style={{ fontSize: '15px', padding: '8px 16px', fontWeight: 700 }}
              >
                50% Complete
              </span>
            </div>

            <div className="progress-track" style={{ height: '12px', marginBottom: '14px' }}>
              <div className="progress-fill" style={{ width: '50%' }} />
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onUploadMissing(activePillar.key, activePillar.topics[0] || '')}
              >
                + Upload Work for {activePillar.label}
              </button>
            </div>
          </div>

          {activeWorks.length > 0 && (
            <div>
              <h4
                className="card-title"
                style={{ fontSize: '15px', marginBottom: '12px', color: 'var(--navy)' }}
              >
                Pending Submissions ({activeWorks.length})
              </h4>
              <div style={{ display: 'grid', gap: '10px' }}>
                {activeWorks.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      background: 'var(--white)',
                      border: '1px solid var(--border)',
                      borderLeft: `4px solid ${w.status === 'Revision' ? '#EF4444' : 'var(--gold)'}`,
                      borderRadius: '10px',
                      padding: '12px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '220px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ color: 'var(--navy)', fontSize: '14px' }}>{w.title}</strong>
                        <StatusBadge status={w.status} />
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                        Topic: <strong>{w.topic}</strong> &bull; By <strong>{w.ownerName}</strong> &bull; {w.date}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {(w.hasFile || w.fileData || w.videoUrl) && (
                        <button
                          type="button"
                          className="btn btn-navy btn-sm"
                          onClick={() => onViewWorkFile(w)}
                        >
                          {w.fileData?.startsWith('data:video/') ||
                          /\.(mp4|webm|mov|m4v|avi|mkv)(\?|$)/i.test(w.fileName || w.videoUrl || '')
                            ? '\u{1F3AC} Watch Video'
                            : '\u{1F4C4} View PDF'}
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => onUpdateStatusInline(w.id, 'Approved')}
                        >
                          Approve
                        </button>
                      )}
                      {canModify(w) && (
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
            </div>
          )}
        </div>
      ) : (
        <div
          className="card"
          style={{ textAlign: 'center', padding: '36px 24px', color: 'var(--muted)' }}
        >
          <p style={{ fontSize: '14.5px', margin: 0 }}>
            Click <strong>Infotainment</strong>, <strong>Awareness Content</strong>, or{' '}
            <strong>Educational Categories</strong> above to view its pending status.
          </p>
        </div>
      )}
    </section>
  );
}
