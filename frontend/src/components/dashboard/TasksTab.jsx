export default function TasksTab({ tasks, currentUser, onUpdateTaskStatus }) {
  const list = tasks.filter((t) => t.assigneeId === currentUser.id || currentUser.role === 'Admin');

  return (
    <section id="tab-tasks" className="dash-tab">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Assigned Tasks</h3>
        </div>
        <div className="table-wrap">
          {list.length ? (
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{t.title}</td>
                    <td>{t.assigneeName}</td>
                    <td>
                      <span
                        className={`badge ${
                          t.priority === 'High'
                            ? 'badge-danger'
                            : t.priority === 'Medium'
                              ? 'badge-warning'
                              : 'badge-info'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td>{t.due}</td>
                    <td>
                      <select
                        className="form-control"
                        style={{
                          width: 'auto',
                          padding: '5px 10px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          borderColor:
                            t.status === 'Done'
                              ? '#86EFAC'
                              : t.status === 'In Progress'
                                ? '#93C5FD'
                                : '#CBD5E1',
                          background:
                            t.status === 'Done'
                              ? '#DCFCE7'
                              : t.status === 'In Progress'
                                ? '#DBEAFE'
                                : '#F1F5F9',
                          color:
                            t.status === 'Done'
                              ? '#15803D'
                              : t.status === 'In Progress'
                                ? '#1D4ED8'
                                : '#0F1F3D'
                        }}
                        value={t.status}
                        onChange={(e) => onUpdateTaskStatus(t.id, e.target.value)}
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>No tasks assigned yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
