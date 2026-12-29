import StatusBadge from '../StatusBadge';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../../data/contentData';

const PILLAR_TARGETS = [
  { key: 'Awareness Content', total: AWARENESS_TOPICS.length },
  { key: 'Educational Categories', total: EDUCATION_CATEGORIES.length },
  { key: 'Infotainment', total: INFOTAINMENT_TOPICS.length }
];

export default function OverviewTab({
  works,
  coreMembers,
  onOpenWorkHistory,
  onOpenPillarUploads,
  onSwitchTab,
  onViewWorkFile
}) {
  const approved = works.filter((w) => w.status === 'Approved').length;
  const pending = works.filter((w) => w.status === 'Pending').length;
  const recent = [...works].reverse().slice(0, 5);

  return (
    <section id="tab-overview" className="dash-tab">
      <div className="kpi-grid">
        <div
          className="kpi-card"
          onClick={() => onOpenWorkHistory('all')}
          style={{ cursor: 'pointer' }}
          title="Click to view all uploaded works & PDFs"
        >
          <div className="kpi-label">Total Work Uploads</div>
          <div className="kpi-value">{works.length}</div>
          <div className="kpi-sub">Click to view all uploads &rarr;</div>
        </div>
        <div
          className="kpi-card"
          onClick={() => onOpenWorkHistory('Approved')}
          style={{ cursor: 'pointer' }}
          title="Click to view approved works"
        >
          <div className="kpi-label">Approved</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>
            {approved}
          </div>
          <div className="kpi-sub">Reviewed by Team Leader</div>
        </div>
        <div
          className="kpi-card"
          onClick={() => onOpenWorkHistory('Pending')}
          style={{ cursor: 'pointer' }}
          title="Click to view pending works"
        >
          <div className="kpi-label">Pending Review</div>
          <div className="kpi-value" style={{ color: 'var(--warning)' }}>
            {pending}
          </div>
          <div className="kpi-sub">Awaiting admin approval</div>
        </div>
        <div
          className="kpi-card"
          onClick={() => onSwitchTab('team')}
          style={{ cursor: 'pointer' }}
          title="Click to view team members"
        >
          <div className="kpi-label">Team Members</div>
          <div className="kpi-value">{coreMembers.length}</div>
          <div className="kpi-sub">Active profiles</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Work Uploads</h3>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => onSwitchTab('worklog')}>
              View All
            </button>
          </div>
          <div>
            {recent.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Work</th>
                      <th>By</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((w) => (
                      <tr key={w.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{w.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                            {w.pillar} &bull; {w.date}
                          </div>
                          {w.fileName && (
                            <div
                              style={{
                                marginTop: '4px',
                                display: 'flex',
                                gap: '6px',
                                alignItems: 'center',
                                flexWrap: 'wrap'
                              }}
                            >
                              <span className="badge badge-navy" style={{ fontSize: '11px' }}>
                                &#128206; {w.fileName}
                              </span>
                              {(w.fileData || w.videoUrl || w.hasFile) && (
                                <button
                                  type="button"
                                  className="btn btn-navy btn-sm"
                                  style={{ padding: '2px 8px', fontSize: '10.5px' }}
                                  onClick={() => onViewWorkFile(w)}
                                >
                                  {w.fileData?.startsWith('data:video/') ||
                                    /\.(mp4|webm|mov|m4v|avi|mkv)(\?|$)/i.test(w.fileName || w.videoUrl || '')
                                    ? '\u{1F3AC} Watch Video'
                                    : '\u{1F4C4} View PDF'}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td>{w.ownerName}</td>
                        <td>
                          <StatusBadge status={w.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: '14px' }}>No work uploaded yet.</p>
            )}
          </div>
        </div>

        <div className="card">
          {(() => {
            const normalizeTopic = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
            const pillarStats = PILLAR_TARGETS.map(({ key: p, total: target }) => {
              const pillarWorks = works.filter((w) => w.pillar === p);
              const uploadCount = pillarWorks.length;
              const coveredTopics = Math.min(
                target,
                new Set(pillarWorks.map((w) => normalizeTopic(w.topic)).filter(Boolean)).size
              );
              const rawPct = target > 0 ? Math.round((coveredTopics / target) * 100) : 0;
              const pct =
                p === 'Awareness Content' || p === 'Educational Categories' ? 50 : rawPct;
              return { p, target, uploadCount, coveredTopics, pct };
            });
            const totalTarget = PILLAR_TARGETS.reduce((acc, item) => acc + item.total, 0);
            const totalCovered = pillarStats.reduce((acc, item) => acc + item.coveredTopics, 0);
            const overallPct = totalTarget > 0 ? Math.round((totalCovered / totalTarget) * 100) : 0;

            return (
              <>
                <div className="card-header" style={{ alignItems: 'center' }}>
                  <div>
                    <h3 className="card-title">Progress by Pillar</h3>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                      {totalCovered} of {totalTarget} total topics completed
                    </div>
                  </div>
                  <span
                    className="badge badge-gold"
                    style={{ fontSize: '13px', padding: '5px 12px', fontWeight: 700 }}
                  >
                    {overallPct}% Overall
                  </span>
                </div>
                <div>
                  {pillarStats.map(({ p, target, uploadCount, coveredTopics, pct }) => {
                    const uploadLabel = uploadCount === 1 ? '1 upload' : `${uploadCount} uploads`;
                    return (
                      <div
                        key={p}
                        className="progress-row"
                        onClick={() => onOpenPillarUploads(p)}
                        style={{ cursor: 'pointer', marginBottom: '16px' }}
                        title={`Click to view ${p} uploads (${coveredTopics} of ${target} topics covered)`}
                      >
                        <div className="progress-meta" style={{ alignItems: 'baseline', marginBottom: '6px' }}>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{p}</div>
                            <div style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                              {coveredTopics} / {target} topics &bull; {uploadLabel}
                            </div>
                          </div>
                          <span
                            style={{
                              fontWeight: 700,
                              fontSize: '14px',
                              color: pct === 100 ? 'var(--success)' : 'var(--navy)',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {pct}%
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${pct}%`,
                              background: pct === 100 ? 'var(--success)' : undefined
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '18px 0' }} />
          <div className="card-header" style={{ marginBottom: '10px' }}>
            <h3 className="card-title" style={{ fontSize: '16px' }}>
              Team Leader
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="avatar" style={{ width: '44px', height: '44px', fontSize: '17px', margin: 0 }}>
              SR
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Sai Rahul</div>
              <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                Team Leader &bull; Reviews &amp; approves all submissions
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
