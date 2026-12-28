import { useEffect, useState } from 'react';
import StatusBadge from './StatusBadge';
import { dataUrlToBlobUrl, downloadDataUrl, parseYouTubeUrl } from '../utils/helpers';

export default function FilePreviewModal({ work, currentUser, onClose, onReview }) {
  const [feedback, setFeedback] = useState('');
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!work) return;
    setFeedback(work.feedback || '');

    if (
      work.fileData &&
      (work.fileData.startsWith('data:application/pdf') || work.fileData.startsWith('data:text/'))
    ) {
      const url = dataUrlToBlobUrl(work.fileData);
      setBlobUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    setBlobUrl(null);
    return undefined;
  }, [work]);

  if (!work) return null;

  const isPdfData =
    work.fileData &&
    (work.fileData.startsWith('data:application/pdf') || work.fileData.startsWith('data:text/'));
  const isPdfUrl =
    Boolean(work.videoUrl) && /\.(pdf|txt)(\?|$)/i.test(work.fileName || work.videoUrl || '');
  const isPdfOrText = Boolean(isPdfData || isPdfUrl);

  const isImageData = work.fileData && work.fileData.startsWith('data:image/');
  const isImageUrl =
    Boolean(work.videoUrl) && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(work.fileName || work.videoUrl || '');
  const isImage = Boolean(isImageData || isImageUrl);

  const isVideo =
    !isPdfOrText &&
    !isImage &&
    (Boolean(work.videoUrl) || (work.fileData && work.fileData.startsWith('data:video/')));

  const pdfSrc = isPdfData ? blobUrl : work.videoUrl;
  const imageSrc = work.fileData || work.videoUrl;
  const videoSrc = work.videoUrl || work.fileData;
  const ytPreview =
    parseYouTubeUrl(work.link)?.embedUrl
      ? parseYouTubeUrl(work.link)
      : parseYouTubeUrl(work.youtubeChannel);

  return (
    <div
      id="file-preview-modal"
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        style={{ maxWidth: '860px', height: '86vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="modal-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '20px' }}>{work.fileName || work.title}</h3>
            <p>
              Uploaded by {work.ownerName} &bull; {work.date}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {isPdfOrText && pdfSrc && (
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => window.open(pdfSrc, '_blank')}
              >
                Open Tab
              </button>
            )}
            {(work.fileData || work.videoUrl) && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (work.fileData) {
                    downloadDataUrl(work.fileData, work.fileName || 'deliverable');
                  } else if (work.videoUrl) {
                    window.open(work.videoUrl, '_blank');
                  }
                }}
              >
                Download
              </button>
            )}
            <button type="button" className="modal-close" onClick={onClose}>
              &times;
            </button>
          </div>
        </div>

        <div
          className="modal-body"
          style={{
            flex: 1,
            padding: '16px',
            overflow: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F1F5F9'
          }}
        >
          {isPdfOrText && pdfSrc ? (
            <iframe
              src={pdfSrc}
              title={work.fileName || work.title}
              style={{ width: '100%', height: '100%', border: 'none', borderRadius: '8px', background: '#fff' }}
            />
          ) : isImage ? (
            <img
              src={imageSrc}
              alt={work.fileName || work.title}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px' }}
            />
          ) : isVideo ? (
            <video
              src={videoSrc}
              controls
              style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', background: '#000' }}
            />
          ) : ytPreview?.embedUrl ? (
            <iframe
              src={ytPreview.embedUrl}
              title={work.title || 'YouTube Video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ width: '100%', height: '100%', border: 'none', borderRadius: '8px', background: '#000' }}
            />
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--slate)', padding: '24px' }}>
              <p style={{ marginBottom: '12px' }}>Preview is not supported in-browser for this file type.</p>
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => downloadDataUrl(work.fileData, work.fileName || 'deliverable')}
              >
                Download File
              </button>
            </div>
          )}
        </div>

        {currentUser?.role === 'Admin' && (
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid var(--border)',
              background: 'var(--white)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '220px' }}>
              <StatusBadge status={work.status} />
              <input
                type="text"
                className="form-control"
                style={{ padding: '7px 12px', fontSize: '13px' }}
                placeholder="Add review feedback for team member (optional)..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => onReview(work.id, 'Approved', feedback)}
              >
                Approve
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onReview(work.id, 'Revision', feedback)}
              >
                Needs Revision
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => onReview(work.id, 'Pending', feedback)}
              >
                Pending
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
