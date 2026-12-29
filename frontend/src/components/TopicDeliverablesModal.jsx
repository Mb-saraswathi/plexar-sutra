import { useEffect, useState } from 'react';
import StatusBadge from './StatusBadge';
import { worksAPI } from '../services/api';
import { dataUrlToBlobUrl, downloadDataUrl } from '../utils/helpers';

export default function TopicDeliverablesModal({
  context,
  works,
  currentUser,
  onClose,
  onOpenFullPreview,
  onStartWork,
  onDeleteWork,
  showToast
}) {
  const [inlineWork, setInlineWork] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!context) {
      setInlineWork(null);
      return;
    }
    const norm = (s) => String(s || '').toLowerCase().trim();
    const matching = [...works].reverse().filter((w) => norm(w.topic) === norm(context.title));
    const firstWithFile = matching.find((w) => w.fileData);
    setInlineWork(firstWithFile || null);
  }, [context, works]);

  useEffect(() => {
    if (
      inlineWork?.fileData &&
      (inlineWork.fileData.startsWith('data:application/pdf') ||
        inlineWork.fileData.startsWith('data:text/'))
    ) {
      const url = dataUrlToBlobUrl(inlineWork.fileData);
      setBlobUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setBlobUrl(null);
    return undefined;
  }, [inlineWork]);

  if (!context) return null;

  const norm = (s) => String(s || '').toLowerCase().trim();
  const matching = [...works].reverse().filter((w) => norm(w.topic) === norm(context.title));

  const isPdfOrText =
    inlineWork?.fileData &&
    (inlineWork.fileData.startsWith('data:application/pdf') ||
      inlineWork.fileData.startsWith('data:text/'));
  const isImage = inlineWork?.fileData && inlineWork.fileData.startsWith('data:image/');

  return (
    <div
      id="topic-modal"
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        style={{ maxWidth: '780px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="modal-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
          <div>
            <span className="badge badge-gold">{context.pillarName}</span>
            <h3 style={{ marginTop: '6px', fontSize: '21px' }}>{context.title}</h3>
            <p>{context.meta}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body" style={{ paddingTop: '16px', overflowY: 'auto', flex: 1 }}>
          <div style={{ marginBottom: '14px' }}>
            {matching.length ? (
              matching.map((w) => (
                <div
                  key={w.id}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid var(--border)',
                    borderLeft: '4px solid var(--gold)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    marginBottom: '10px'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                      marginBottom: '4px'
                    }}
                  >
                    <strong style={{ color: 'var(--navy)', fontSize: '14px' }}>{w.title}</strong>
                    <StatusBadge status={w.status} />
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>
                    Uploaded by <strong>{w.ownerName}</strong> &bull; {w.date}
                  </div>
                  {w.notes && (
                    <div style={{ fontSize: '12.5px', color: 'var(--slate)', marginBottom: '8px' }}>{w.notes}</div>
                  )}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {w.fileName && (
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        onClick={async () => {
                          if (w.fileData || w.videoUrl) {
                            setInlineWork(w);
                          } else if (w.hasFile) {
                            try {
                              showToast('Loading file preview...');
                              const res = await worksAPI.getById(w.id);
                              if (res?.work) setInlineWork(res.work);
                            } catch (err) {
                              showToast(err.message);
                            }
                          } else {
                            showToast('PDF preview not available for this older upload.');
                          }
                        }}
                      >
                        <span>View PDF ({w.fileName})</span>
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
                      <a href={w.link} target="_blank" rel="noreferrer" className="btn btn-outline-dark btn-sm">
                        Open Link
                      </a>
                    )}
                    {onDeleteWork &&
                      (w.ownerId === currentUser?.id ||
                        currentUser?.role === 'Admin' ||
                        currentUser?.role === 'Member') && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteWork(w.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  background: '#F8FAFC',
                  border: '1px dashed var(--border)',
                  borderRadius: '8px',
                  color: 'var(--muted)',
                  fontSize: '13.5px'
                }}
              >
                No PDFs or deliverables uploaded for this topic yet.
              </div>
            )}
          </div>

          {inlineWork && (isPdfOrText || isImage) && (
            <div
              style={{
                marginBottom: '16px',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                overflow: 'hidden',
                background: '#F1F5F9'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: 'var(--navy)',
                  color: '#fff',
                  fontSize: '12.5px'
                }}
              >
                <span style={{ fontWeight: 600 }}>{inlineWork.fileName || inlineWork.title}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ padding: '3px 10px', fontSize: '11px' }}
                    onClick={() => {
                      onClose();
                      onOpenFullPreview(inlineWork);
                    }}
                  >
                    Full Screen
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ padding: '3px 10px', fontSize: '11px' }}
                    onClick={() => downloadDataUrl(inlineWork.fileData, inlineWork.fileName || 'deliverable')}
                  >
                    Download
                  </button>
                </div>
              </div>
              {isPdfOrText && blobUrl && (
                <iframe
                  src={blobUrl}
                  title={inlineWork.fileName || inlineWork.title}
                  style={{ width: '100%', height: '380px', border: 'none', background: '#fff' }}
                />
              )}
              {isImage && (
                <img
                  src={inlineWork.fileData}
                  alt={inlineWork.fileName || inlineWork.title}
                  style={{ maxWidth: '100%', maxHeight: '380px', display: 'block', margin: '0 auto' }}
                />
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onStartWork(context)}>
              + Upload Work on This Topic
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
