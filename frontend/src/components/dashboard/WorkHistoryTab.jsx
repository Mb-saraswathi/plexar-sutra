import StatusBadge from '../StatusBadge';
import { downloadDataUrl, parseYouTubeUrl } from '../../utils/helpers';

export default function WorkHistoryTab({
  works,
  currentUser,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onClearFilters,
  onBack,
  onViewWorkFile,
  onUpdateStatusInline,
  onReviewPrompt,
  onEditWork,
  onDeleteWork
}) {
  const q = (searchQuery || '').toLowerCase().trim();
  const rows = [...works].reverse().filter((w) => {
    const matchQ =
      !q ||
      w.title.toLowerCase().includes(q) ||
      w.ownerName.toLowerCase().includes(q) ||
      w.topic.toLowerCase().includes(q);
    const matchS = statusFilter === 'all' || w.status === statusFilter;
    return matchQ && matchS;
  });

  return (
    <section id="tab-worklog" className="dash-tab">
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={onBack}>
              &larr; Back
            </button>
            <h3 className="card-title">All Team Work Uploads</h3>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="search-input"
              style={{ maxWidth: '220px' }}
              placeholder="Search uploads..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Revision">Needs Revision</option>
            </select>
            {(q || statusFilter !== 'all') && (
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={onClearFilters}>
                Show All
              </button>
            )}
          </div>
        </div>

        <div className="table-wrap">
          {rows.length ? (
            <table>
              <thead>
                <tr>
                  <th>Deliverable</th>
                  <th>Pillar &amp; Topic</th>
                  <th>Uploaded By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{w.title}</div>
                      {(w.selectedPerson || w.personPhoto || w.youtubeChannel) && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '4px',
                            marginBottom: '4px',
                            flexWrap: 'wrap',
                            fontSize: '12px',
                            color: 'var(--navy)'
                          }}
                        >
                          {w.personPhoto && (
                            <img
                              src={w.personPhoto}
                              alt={w.selectedPerson || 'Selected person'}
                              style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                padding: '2px',
                                background: '#fff',
                                border: '2px solid var(--gold)',
                                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.16)'
                              }}
                            />
                          )}
                          {w.selectedPerson && (
                            <span>
                              <strong>Selected Person:</strong> {w.selectedPerson}
                            </span>
                          )}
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
                      )}
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{w.notes}</div>
                      {w.fileName && (
                        <div
                          style={{
                            fontSize: '11.5px',
                            marginTop: '6px',
                            display: 'flex',
                            gap: '6px',
                            alignItems: 'center',
                            flexWrap: 'wrap'
                          }}
                        >
                          <span className="badge badge-navy">&#128206; {w.fileName}</span>
                          {(w.fileData || w.videoUrl || w.hasFile) && (
                            <>
                              <button
                                type="button"
                                className="btn btn-navy btn-sm"
                                style={{ padding: '2px 9px', fontSize: '11px' }}
                                onClick={() => onViewWorkFile(w)}
                              >
                                {w.fileData?.startsWith('data:video/') ||
                                /\.(mp4|webm|mov|m4v|avi|mkv)(\?|$)/i.test(w.fileName || w.videoUrl || '')
                                  ? '\u{1F3AC} Watch Video'
                                  : '\u{1F4C4} View PDF'}
                              </button>
                              {w.fileData && (
                                <button
                                  type="button"
                                  className="btn btn-outline-dark btn-sm"
                                  style={{ padding: '2px 8px', fontSize: '11px' }}
                                  onClick={() => downloadDataUrl(w.fileData, w.fileName || 'deliverable')}
                                >
                                  Download
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                      {w.link && (
                        <div style={{ fontSize: '11.5px', marginTop: '4px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                          {parseYouTubeUrl(w.link)?.embedUrl && !w.fileData && (
                            <button
                              type="button"
                              className="btn btn-navy btn-sm"
                              style={{ padding: '2px 9px', fontSize: '11px' }}
                              onClick={() => onViewWorkFile(w)}
                            >
                              Watch Video
                            </button>
                          )}
                          <a
                            href={w.link}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--info)', textDecoration: 'underline' }}
                          >
                            Open Link
                          </a>
                        </div>
                      )}
                      {w.feedback && (
                        <div style={{ fontSize: '11.5px', marginTop: '4px', color: 'var(--navy)' }}>
                          <strong>Admin note:</strong> {w.feedback}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-gold">{w.pillar}</span>
                      <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{w.topic}</div>
                    </td>
                    <td>
                      <strong>{w.ownerName}</strong>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{w.date}</td>
                    <td>
                      {currentUser.role === 'Admin' ? (
                        <select
                          className="form-control"
                          style={{
                            width: 'auto',
                            padding: '5px 10px',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            borderColor:
                              w.status === 'Approved'
                                ? '#86EFAC'
                                : w.status === 'Revision'
                                  ? '#FCA5A5'
                                  : '#FCD34D',
                            background:
                              w.status === 'Approved'
                                ? '#DCFCE7'
                                : w.status === 'Revision'
                                  ? '#FEE2E2'
                                  : '#FEF3C7',
                            color:
                              w.status === 'Approved'
                                ? '#15803D'
                                : w.status === 'Revision'
                                  ? '#B91C1C'
                                  : '#B45309'
                          }}
                          value={w.status}
                          onChange={(e) => onUpdateStatusInline(w.id, e.target.value)}
                        >
                          <option value="Pending">Pending Review</option>
                          <option value="Approved">Approved</option>
                          <option value="Revision">Needs Revision</option>
                        </select>
                      ) : (
                        <StatusBadge status={w.status} />
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {currentUser.role === 'Admin' && (
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm"
                          style={{ marginRight: '4px' }}
                          onClick={() => onReviewPrompt(w)}
                        >
                          Note
                        </button>
                      )}
                      {w.ownerId === currentUser.id ||
                      currentUser.role === 'Admin' ||
                      currentUser.role === 'Member' ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            style={{ marginRight: '4px' }}
                            onClick={() => onEditWork(w)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => onDeleteWork(w.id)}
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        currentUser.role !== 'Admin' && (
                          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>—</span>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '14px', padding: '12px 0' }}>
              No matching work uploads found.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
