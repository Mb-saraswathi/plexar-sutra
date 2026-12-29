import { useEffect, useState } from 'react';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../data/contentData';
import { worksAPI } from '../services/api';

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
      else reject(new Error(`Upload failed (HTTP ${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Network error while uploading file.'));
    xhr.send(file);
  });

export default function EditWorkModal({ work, onClose, onSave, showToast }) {
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState('Awareness Content');
  const [topic, setTopic] = useState(AWARENESS_TOPICS[0]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [youtubeChannel, setYoutubeChannel] = useState('');
  const [personPhoto, setPersonPhoto] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [link, setLink] = useState('');

  // Separate PDF / Document state
  const [fileName, setFileName] = useState('');
  const [fileData, setFileData] = useState('');
  const [newPdfFile, setNewPdfFile] = useState(null);
  const [pdfInputKey, setPdfInputKey] = useState(0);

  // Separate Video state
  const [videoName, setVideoName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [newVideoFile, setNewVideoFile] = useState(null);
  const [videoInputKey, setVideoInputKey] = useState(0);

  const [uploadProgress, setUploadProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!work) return;
    const nextPillar = work.pillar || 'Awareness Content';
    const list = getTopicsForPillar(nextPillar);
    setTitle(work.title || '');
    setPillar(nextPillar);
    setTopic(work.topic && list.includes(work.topic) ? work.topic : list[0] || '');
    setSelectedPerson(work.selectedPerson || '');
    setYoutubeChannel(work.youtubeChannel || '');
    setPersonPhoto(work.personPhoto || '');
    setDate(work.date || new Date().toISOString().slice(0, 10));
    setNotes(work.notes || '');
    setLink(work.link || '');

    const isLegacyVideo =
      !work.videoName &&
      /\.(mp4|webm|mov|m4v|avi|mkv)(\?|$)/i.test(work.fileName || '');

    if (isLegacyVideo) {
      setFileName('');
      setFileData('');
      setVideoName(work.fileName || '');
      setVideoUrl(work.videoUrl || '');
    } else {
      setFileName(work.fileName || '');
      setFileData(work.fileData || '');
      setVideoName(work.videoName || '');
      setVideoUrl(work.videoUrl || '');
    }

    setNewPdfFile(null);
    setNewVideoFile(null);
    setPdfInputKey((k) => k + 1);
    setVideoInputKey((k) => k + 1);
    setUploadProgress(null);
  }, [work]);

  if (!work) return null;

  const topics = getTopicsForPillar(pillar);

  const handlePillarChange = (nextPillar) => {
    setPillar(nextPillar);
    const list = getTopicsForPillar(nextPillar);
    setTopic(list[0] || '');
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Person photo must be smaller than 2 MB.');
      e.target.value = '';
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setPersonPhoto(dataUrl);
  };

  const handleRemovePdf = () => {
    setNewPdfFile(null);
    setFileName('');
    setFileData('');
    setPdfInputKey((k) => k + 1);
  };

  const handleRemoveVideo = () => {
    setNewVideoFile(null);
    setVideoName('');
    setVideoUrl('');
    setVideoInputKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Work title is required.');
      return;
    }
    if (!selectedPerson.trim()) {
      showToast('Selected person is required.');
      return;
    }

    setSaving(true);
    try {
      let nextFileName = fileName;
      let nextFileData = fileData;
      let nextVideoName = videoName;
      let nextVideoUrl = videoUrl;

      if (newPdfFile) {
        if (newPdfFile.size > 4 * 1024 * 1024) {
          throw new Error('PDF is larger than 4 MB. Please upload a smaller PDF or share an external link.');
        }
        nextFileName = newPdfFile.name;
        nextFileData = await readFileAsDataUrl(newPdfFile);
      }

      if (newVideoFile) {
        nextVideoName = newVideoFile.name;
        nextVideoUrl = '';
        try {
          setUploadProgress(0);
          const { signedUrl, publicUrl } = await worksAPI.getUploadUrl({
            fileName: newVideoFile.name,
            contentType: newVideoFile.type || 'video/mp4'
          });
          await uploadFileToSignedUrl(signedUrl, newVideoFile, setUploadProgress);
          nextVideoUrl = publicUrl;
        } catch (storageErr) {
          if (newVideoFile.size <= 4 * 1024 * 1024) {
            nextVideoUrl = await readFileAsDataUrl(newVideoFile);
          } else {
            throw storageErr;
          }
        }
      }

      await onSave(work.id, {
        title: title.trim(),
        pillar,
        topic,
        selectedPerson: selectedPerson.trim(),
        personPhoto,
        youtubeChannel: youtubeChannel.trim(),
        date,
        notes: notes.trim(),
        fileName: nextFileName,
        fileData: nextFileData,
        videoName: nextVideoName,
        videoUrl: nextVideoUrl,
        link: link.trim()
      });
      onClose();
    } catch (err) {
      if (err?.message) showToast(err.message);
    } finally {
      setUploadProgress(null);
      setSaving(false);
    }
  };

  const currentPdfLabel = newPdfFile ? newPdfFile.name : fileName;
  const currentVideoLabel = newVideoFile ? newVideoFile.name : videoName || (videoUrl ? 'Uploaded Video' : '');

  return (
    <div
      id="edit-work-modal"
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth: '680px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '20px' }}>Edit Deliverable</h3>
            <p>Modify details, replace or remove PDF and video separately, and save changes.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" style={{ overflowY: 'auto', paddingTop: '16px' }}>
          <div className="form-group">
            <label className="form-label">Work Title *</label>
            <input
              type="text"
              className="form-control"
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
              <label className="form-label">Topic *</label>
              <select className="form-control" value={topic} onChange={(e) => setTopic(e.target.value)} required>
                {topics.map((t, index) => (
                  <option key={t} value={t}>
                    {String(index + 1).padStart(2, '0')}. {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Selected Person *</label>
              <input
                type="text"
                className="form-control"
                value={selectedPerson}
                onChange={(e) => setSelectedPerson(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">YouTube Channel Link</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://www.youtube.com/@channel"
                value={youtubeChannel}
                onChange={(e) => setYoutubeChannel(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Selected Person Photo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <input type="file" className="form-control" style={{ flex: 1 }} accept="image/*" onChange={handlePhotoChange} />
              {personPhoto && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src={personPhoto}
                    alt={selectedPerson || 'Person'}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--gold)'
                    }}
                  />
                  <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setPersonPhoto('')}>
                    Remove Photo
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="form-row">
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
            <div className="form-group">
              <label className="form-label">External Video Link</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description About That Video (optional)</label>
            <textarea
              className="form-control"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">PDF / Document Upload</label>
              <input
                key={`pdf-${pdfInputKey}`}
                type="file"
                className="form-control"
                accept="application/pdf,.pdf,.doc,.docx,.ppt,.pptx,.txt"
                onChange={(e) => setNewPdfFile(e.target.files?.[0] || null)}
              />
              {currentPdfLabel && (
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '6px 10px',
                    background: '#F8FAFC',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                >
                  <span style={{ color: 'var(--navy)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentPdfLabel}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ padding: '2px 8px', fontSize: '11px', flexShrink: 0 }}
                    onClick={handleRemovePdf}
                  >
                    Remove PDF
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Video Upload (Unlimited Duration)</label>
              <input
                key={`video-${videoInputKey}`}
                type="file"
                className="form-control"
                accept="video/*"
                onChange={(e) => setNewVideoFile(e.target.files?.[0] || null)}
              />
              {currentVideoLabel && (
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '6px 10px',
                    background: '#F8FAFC',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                >
                  <span style={{ color: 'var(--navy)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentVideoLabel}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ padding: '2px 8px', fontSize: '11px', flexShrink: 0 }}
                    onClick={handleRemoveVideo}
                  >
                    Remove Video
                  </button>
                </div>
              )}
            </div>
          </div>

          {uploadProgress !== null && (
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px', fontWeight: 600 }}>
                <span>Uploading new video...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
