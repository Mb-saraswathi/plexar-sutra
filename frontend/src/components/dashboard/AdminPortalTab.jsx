import { useEffect, useState } from 'react';
import StatusBadge from '../StatusBadge';
import { downloadBlob, downloadDataUrl } from '../../utils/helpers';

export default function AdminPortalTab({
  works,
  tasks,
  users,
  coreMembers,
  announcement,
  onViewWorkFile,
  onReviewWork,
  onAssignTask,
  onPostAnnouncement,
  showToast
}) {
  const assignableMembers = coreMembers.filter((u) => u.role !== 'Admin');

  const [feedbackMap, setFeedbackMap] = useState({});
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState(assignableMembers[0]?.id || '');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskDue, setTaskDue] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [annText, setAnnText] = useState('');

  useEffect(() => {
    const initial = {};
    works.forEach((w) => {
      initial[w.id] = w.feedback || '';
    });
    setFeedbackMap(initial);
  }, [works]);

  useEffect(() => {
    if ((!taskAssignee || !assignableMembers.some((m) => m.id === taskAssignee)) && assignableMembers.length) {
      setTaskAssignee(assignableMembers[0].id);
    }
  }, [assignableMembers, taskAssignee]);

  const pending = works.filter((w) => w.status === 'Pending').length;
  const approved = works.filter((w) => w.status === 'Approved').length;
  const openTasks = tasks.filter((t) => t.status !== 'Done').length;
  const rows = [...works].reverse();
  const maxUploads = Math.max(...coreMembers.map((u) => works.filter((w) => w.ownerId === u.id).length), 1);

  const exportCSV = () => {
    const headers = [
      'Title',
      'Pillar',
      'Topic',
      'Member',
      'Date',
      'Status',
      'File',
      'Link',
      'Notes',
      'Admin Feedback'
    ];
    const lines = [headers.join(',')];
    works.forEach((w) => {
      const vals = [
        w.title,
        w.pillar,
        w.topic,
        w.ownerName,
        w.date,
        w.status,
        w.fileName,
        w.link,
        w.notes,
        w.feedback
      ];
      lines.push(vals.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
    });
    downloadBlob(lines.join('\n'), 'plexar-sutra-work-report.csv', 'text/csv');
    showToast('CSV report downloaded.');
  };

  const exportJSON = () => {
    downloadBlob(
      JSON.stringify({ users, works, tasks, announcement }, null, 2),
      'plexar-sutra-backup.json',
      'application/json'
    );
    showToast('JSON backup downloaded.');
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    await onAssignTask({
      title: taskTitle.trim(),
      assigneeId: taskAssignee,
      priority: taskPriority,
      due: taskDue
    });
    setTaskTitle('');
    setTaskPriority('Medium');
    setTaskDue(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  };

  const handleAnnSubmit = async (e) => {
    e.preventDefault();
    await onPostAnnouncement(annText.trim());
    setAnnText('');
  };

  return (
    <section id="tab-admin" className="dash-tab">
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Awaiting Review</div>
          <div className="kpi-value" style={{ color: 'var(--warning)' }}>
            {pending}
          </div>
          <div className="kpi-sub">Action needed</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Approved Total</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>
            {approved}
          </div>
          <div className="kpi-sub">Completed &amp; verified</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Open Tasks</div>
          <div className="kpi-value">{openTasks}</div>
          <div className="kpi-sub">Assigned to team</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Team Members</div>
          <div className="kpi-value">{coreMembers.length}</div>
          <div className="kpi-sub">Registered accounts</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Admin Review Queue (Approve / Reject Uploads)</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={exportCSV}>
              Export CSV
            </button>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={exportJSON}>
              Backup JSON
            </button>
          </div>
        </div>
        <div className="table-wrap">
          {rows.length ? (
            <table>
              <thead>
                <tr>
                  <th>Work</th>
                  <th>Member</th>
                  <th>Status</th>
                  <th>Review Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{w.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        {w.pillar} &bull; {w.topic}
                      </div>
                      {(w.selectedPerson || w.personPhoto || w.youtubeChannel) && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '4px',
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
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                padding: '2px',
                                background: '#fff',
                                border: '2px solid var(--gold)',
                                boxShadow: '0 4px 10px rgba(15, 23, 42, 0.15)'
                              }}
                            />
                          )}
                          {w.selectedPerson && (
                            <span>
                              <strong>Person:</strong> {w.selectedPerson}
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
                          <span className="badge badge-navy">&#128206; {w.fileName}</span>
                          {w.fileData && (
                            <>
                              <button
                                type="button"
                                className="btn btn-navy btn-sm"
                                style={{ padding: '2px 9px', fontSize: '11px' }}
                                onClick={() => onViewWorkFile(w)}
                              >
                                View PDF
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                style={{ padding: '2px 8px', fontSize: '11px' }}
                                onClick={() => downloadDataUrl(w.fileData, w.fileName || 'deliverable')}
                              >
                                Download
                              </button>
                            </>
                          )}
                        </div>
                      )}
                      {w.link && (
                        <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                          <a
                            href={w.link}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--info)', textDecoration: 'underline' }}
                          >
                            Open External Link
                          </a>
                        </div>
                      )}
                    </td>
                    <td>{w.ownerName}</td>
                    <td>
                      <StatusBadge status={w.status} />
                    </td>
                    <td style={{ minWidth: '300px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <input
                          type="text"
                          className="form-control"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                          value={feedbackMap[w.id] ?? ''}
                          onChange={(e) =>
                            setFeedbackMap((prev) => ({ ...prev, [w.id]: e.target.value }))
                          }
                          placeholder="Optional feedback note..."
                        />
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          {(w.fileData || w.link) && (
                            <button
                              type="button"
                              className="btn btn-navy btn-sm"
                              onClick={() =>
                                w.fileData ? onViewWorkFile(w) : window.open(w.link, '_blank')
                              }
                            >
                              Open PDF &amp; Review
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => onReviewWork(w.id, 'Approved', feedbackMap[w.id] || '')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => onReviewWork(w.id, 'Revision', feedbackMap[w.id] || '')}
                          >
                            Needs Revision
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            onClick={() => onReviewWork(w.id, 'Pending', feedbackMap[w.id] || '')}
                          >
                            Pending
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>No uploads to review.</p>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Assign New Task</h3>
          </div>
          <form onSubmit={handleAssignSubmit}>
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Finalize 10 topics for Infotainment"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Assign To *</label>
                <select
                  className="form-control"
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  required
                >
                  {assignableMembers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-control"
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date *</label>
              <input
                type="date"
                className="form-control"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-navy">
              Assign Task
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Post Team Announcement</h3>
          </div>
          <form onSubmit={handleAnnSubmit}>
            <div className="form-group">
              <label className="form-label">Announcement Message *</label>
              <textarea
                className="form-control"
                placeholder="Write an update for Mohan, Akash, Saraswathi, and all team members..."
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Broadcast Announcement
            </button>
          </form>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '18px 0' }} />
          <h4 className="card-title" style={{ fontSize: '16px', marginBottom: '12px' }}>
            Member Contributions
          </h4>
          <div>
            {coreMembers.map((u) => {
              const cnt = works.filter((w) => w.ownerId === u.id).length;
              const pct = Math.round((cnt / maxUploads) * 100);
              return (
                <div key={u.id} className="progress-row">
                  <div className="progress-meta">
                    <span>{u.name}</span>
                    <span>{cnt} uploads</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
