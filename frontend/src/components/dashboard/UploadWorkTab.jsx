import { useEffect, useState } from 'react';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../../data/contentData';
import { worksAPI } from '../../services/api';
import { parseYouTubeUrl } from '../../utils/helpers';

function getTopicsForPillar(pillar) {
  if (pillar === 'Educational Categories') return EDUCATION_CATEGORIES.map((c) => c.title);
  if (pillar === 'Infotainment') return INFOTAINMENT_TOPICS;
  return AWARENESS_TOPICS;
}

const readFileAsDataUrl = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result || '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

const uploadFileToSignedUrl = (signedUrl, file, onProgress) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', signedUrl, true);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Video upload failed (HTTP ${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Network error while uploading video.'));
    xhr.send(file);
  });

export default function UploadWorkTab({ currentUser, prefillContext, onUploadWork, showToast }) {
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState('Awareness Content');
  const [topic, setTopic] = useState(AWARENESS_TOPICS[0]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [youtubeChannel, setYoutubeChannel] = useState('');
  const [photoObj, setPhotoObj] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [link, setLink] = useState('');
  const [fileObj, setFileObj] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const topics = getTopicsForPillar(pillar);
  const ytFromExternal = parseYouTubeUrl(link);
  const ytFromChannel = parseYouTubeUrl(youtubeChannel);
  const activeYouTube = ytFromExternal?.embedUrl
    ? ytFromExternal
    : ytFromChannel?.embedUrl
      ? ytFromChannel
      : ytFromExternal || ytFromChannel;

  useEffect(() => {
    if (prefillContext) {
      const nextPillar = prefillContext.pillar || 'Awareness Content';
      setPillar(nextPillar);
      const list = getTopicsForPillar(nextPillar);
      setTopic(prefillContext.topic && list.includes(prefillContext.topic) ? prefillContext.topic : list[0]);
    }
  }, [prefillContext]);

  useEffect(() => {
    if (fileObj && fileObj.type && fileObj.type.startsWith('video/')) {
      const url = URL.createObjectURL(fileObj);
      setVideoPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setVideoPreviewUrl('');
    return undefined;
  }, [fileObj]);

  useEffect(() => {
    if (photoObj && photoObj.type && photoObj.type.startsWith('image/')) {
      const url = URL.createObjectURL(photoObj);
      setPhotoPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPhotoPreviewUrl('');
    return undefined;
  }, [photoObj]);

  const handlePillarChange = (nextPillar) => {
    setPillar(nextPillar);
    const list = getTopicsForPillar(nextPillar);
    setTopic(list[0] || '');
  };

  const handleReset = () => {
    setTitle('');
    setPillar('Awareness Content');
    setTopic(AWARENESS_TOPICS[0]);
    setSelectedPerson('');
    setYoutubeChannel('');
    setPhotoObj(null);
    setDate(new Date().toISOString().slice(0, 10));
    setNotes('');
    setLink('');
    setFileObj(null);
    setUploadProgress(null);
    setPhotoInputKey((k) => k + 1);
    setFileInputKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPerson.trim()) {
      showToast('Please enter the selected person for this video.');
      return;
    }

    if (photoObj && photoObj.size > 2 * 1024 * 1024) {
      showToast('Person photo must be smaller than 2 MB.');
      return;
    }

    setSubmitting(true);
    try {
      let personPhoto = '';
      if (photoObj) {
        personPhoto = await readFileAsDataUrl(photoObj);
      }

      let fileData = '';
      let videoUrl = '';
      let fileName = '';
      if (fileObj) {
        fileName = fileObj.name;
        try {
          setUploadProgress(0);
          const { signedUrl, publicUrl } = await worksAPI.getUploadUrl({
            fileName: fileObj.name,
            contentType: fileObj.type || 'video/mp4'
          });
          await uploadFileToSignedUrl(signedUrl, fileObj, setUploadProgress);
          videoUrl = publicUrl;
        } catch (storageErr) {
          if (fileObj.size <= 4 * 1024 * 1024) {
            fileData = await readFileAsDataUrl(fileObj);
          } else {
            throw storageErr;
          }
        }
      }

      await onUploadWork({
        title: title.trim(),
        pillar,
        topic,
        selectedPerson: selectedPerson.trim(),
        personPhoto,
        youtubeChannel: youtubeChannel.trim(),
        date,
        notes: notes.trim(),
        fileName,
        fileData,
        videoUrl,
        link: link.trim()
      });
      handleReset();
    } catch (err) {
      if (err?.message) showToast(err.message);
    } finally {
      setUploadProgress(null);
      setSubmitting(false);
    }
  };

  return (
    <section id="tab-upload" className="dash-tab">
      <div className="card" style={{ maxWidth: '780px' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Upload Completed Work</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Select the topic, add the selected person&apos;s details, upload their photo &amp; video, and describe the deliverable.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Work Title *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Topic video by guest speaker"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Content Pillar *</label>
              <select
                className="form-control"
                value={pillar}
                onChange={(e) => handlePillarChange(e.target.value)}
                required
              >
                <option value="Awareness Content">Awareness Content (27 Topics)</option>
                <option value="Educational Categories">Educational Categories (51 Categories)</option>
                <option value="Infotainment">Infotainment (80 Topics)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                Topic * <span style={{ color: 'var(--muted)', fontWeight: 500 }}>({topics.length} items)</span>
              </label>
              <select className="form-control" value={topic} onChange={(e) => setTopic(e.target.value)} required>
                {topics.map((t, index) => (
                  <option key={t} value={t}>
                    {String(index + 1).padStart(2, '0')}. {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              background: '#F8FAFC',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '16px',
              marginBottom: '16px'
            }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--navy)',
                marginBottom: '12px'
              }}
            >
              Selected Person Details
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Selected Person *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter full name of the selected person"
                  value={selectedPerson}
                  onChange={(e) => setSelectedPerson(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">YouTube Channel Link (optional)</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://www.youtube.com/@channel"
                  value={youtubeChannel}
                  onChange={(e) => setYoutubeChannel(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Selected Person Photo Upload (JPG, PNG, WebP — max 2 MB)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <input
                  key={`photo-${photoInputKey}`}
                  type="file"
                  className="form-control"
                  style={{ flex: 1, minWidth: '220px' }}
                  accept="image/*"
                  onChange={(e) => setPhotoObj(e.target.files?.[0] || null)}
                />
                {photoPreviewUrl && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '10px 14px',
                      background: 'var(--white)',
                      border: '1px solid var(--border)',
                      borderRadius: '14px',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <img
                      src={photoPreviewUrl}
                      alt={selectedPerson || 'Selected person preview'}
                      style={{
                        width: '88px',
                        height: '88px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        padding: '3px',
                        background: 'var(--white)',
                        border: '2.5px solid var(--gold)',
                        boxShadow: '0 6px 16px rgba(15, 23, 42, 0.18)'
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--navy)' }}>
                        {selectedPerson.trim() || 'Selected Person'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        style={{ borderRadius: '999px', padding: '4px 12px', fontSize: '11.5px' }}
                        onClick={() => {
                          setPhotoObj(null);
                          setPhotoInputKey((k) => k + 1);
                        }}
                      >
                        Remove Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Submitted By</label>
              <input
                type="text"
                className="form-control"
                value={`${currentUser.name} (${currentUser.title || currentUser.role})`}
                readOnly
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date Completed *</label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description About That Video (optional)</label>
            <textarea
              className="form-control"
              placeholder="Write a description about that video, key message, highlights, or context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Video or PDF / Document Upload (MP4, WebM, PDF, DOC, PPT, Image)
              </label>
              <input
                key={`video-${fileInputKey}`}
                type="file"
                className="form-control"
                accept="video/*,application/pdf,.pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                onChange={(e) => setFileObj(e.target.files?.[0] || null)}
              />
              {fileObj && (
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: '#F8FAFC',
                    border: '1px solid var(--border)',
                    fontSize: '12.5px'
                  }}
                >
                  <span style={{ color: 'var(--navy)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fileObj.name}{' '}
                    <span style={{ color: 'var(--muted)', fontWeight: 500 }}>({formatFileSize(fileObj.size)})</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ padding: '2px 8px', fontSize: '11px', flexShrink: 0 }}
                    onClick={() => {
                      setFileObj(null);
                      setFileInputKey((k) => k + 1);
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">
                External Video Link (optional — Drive / YouTube / Vimeo)
              </label>
              <input
                type="url"
                className="form-control"
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>

          {videoPreviewUrl && (
            <div className="form-group">
              <label className="form-label">Video Preview</label>
              <video
                src={videoPreviewUrl}
                controls
                style={{
                  width: '100%',
                  maxHeight: '320px',
                  borderRadius: '10px',
                  background: '#000',
                  border: '1px solid var(--border)'
                }}
              />
            </div>
          )}

          {activeYouTube && (
            <div className="form-group">
              <label className="form-label">
                {activeYouTube.embedUrl ? 'YouTube Player Preview' : 'YouTube Channel Link'}
              </label>
              {activeYouTube.embedUrl ? (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    paddingTop: '56.25%',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    background: '#000',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <iframe
                    src={activeYouTube.embedUrl}
                    title="YouTube Video Player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      border: 'none'
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    background: '#FEF2F2',
                    border: '1px solid #FECACA'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#991B1B' }}>
                      YouTube Channel Ready
                    </div>
                    <div style={{ fontSize: '12px', color: '#7F1D1D', marginTop: '2px' }}>
                      YouTube @handle links open directly on YouTube. Paste a video, Shorts, playlist, or /channel/UC... link to play inline.
                    </div>
                  </div>
                  <a
                    href={activeYouTube.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-danger btn-sm"
                  >
                    Open Channel on YouTube
                  </a>
                </div>
              )}
            </div>
          )}

          {uploadProgress !== null && (
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px', color: 'var(--navy)', fontWeight: 600 }}>
                <span>Uploading video...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Uploading...' : 'Submit Work for Review'}
            </button>
            <button type="button" className="btn btn-outline-dark" onClick={handleReset}>
              Clear
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
