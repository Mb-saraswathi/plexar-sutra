import { useEffect, useState } from 'react';
import { AWARENESS_TOPICS, EDUCATION_CATEGORIES, INFOTAINMENT_TOPICS } from '../../data/contentData';

function getTopicsForPillar(pillar) {
  if (pillar === 'Educational Categories') return EDUCATION_CATEGORIES.map((c) => c.title);
  if (pillar === 'Infotainment') return INFOTAINMENT_TOPICS;
  return AWARENESS_TOPICS;
}

export default function UploadWorkTab({ currentUser, prefillContext, onUploadWork, showToast }) {
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState('Awareness Content');
  const [topic, setTopic] = useState(AWARENESS_TOPICS[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [link, setLink] = useState('');
  const [fileObj, setFileObj] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const topics = getTopicsForPillar(pillar);

  useEffect(() => {
    if (prefillContext) {
      const nextPillar = prefillContext.pillar || 'Awareness Content';
      setPillar(nextPillar);
      const list = getTopicsForPillar(nextPillar);
      setTopic(prefillContext.topic && list.includes(prefillContext.topic) ? prefillContext.topic : list[0]);
    }
  }, [prefillContext]);

  const handlePillarChange = (nextPillar) => {
    setPillar(nextPillar);
    const list = getTopicsForPillar(nextPillar);
    setTopic(list[0] || '');
  };

  const handleReset = () => {
    setTitle('');
    setPillar('Awareness Content');
    setTopic(AWARENESS_TOPICS[0]);
    setDate(new Date().toISOString().slice(0, 10));
    setNotes('');
    setLink('');
    setFileObj(null);
    setFileInputKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const submitPayload = async (fileData, fileName) => {
      try {
        await onUploadWork({
          title: title.trim(),
          pillar,
          topic,
          date,
          notes: notes.trim(),
          fileName: fileName || '',
          fileData: fileData || '',
          link: link.trim()
        });
        handleReset();
      } finally {
        setSubmitting(false);
      }
    };

    if (fileObj) {
      if (fileObj.size > 4 * 1024 * 1024) {
        showToast('File is larger than 4 MB. Please use an External Link (Google Drive) for large files.');
        await submitPayload('', fileObj.name);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => submitPayload(reader.result, fileObj.name);
      reader.onerror = () => submitPayload('', fileObj.name);
      reader.readAsDataURL(fileObj);
    } else {
      await submitPayload('', '');
    }
  };

  return (
    <section id="tab-upload" className="dash-tab">
      <div className="card" style={{ maxWidth: '780px' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Upload Completed Work</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Log who completed what, attach a file reference or document, and send it to Sai Rahul (Admin) for review.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Work Title *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Script draft for AI Agents & Automation"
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
                Topic / Category * <span style={{ color: 'var(--muted)', fontWeight: 500 }}>({topics.length} items)</span>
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
            <label className="form-label">Work Summary / Notes *</label>
            <textarea
              className="form-control"
              placeholder="Describe what you completed, key deliverables, links, or status updates..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Attach File (optional — PDF, DOC, Image, PPT, TXT)</label>
              <input
                key={fileInputKey}
                type="file"
                className="form-control"
                onChange={(e) => setFileObj(e.target.files?.[0] || null)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">External Link (optional — Drive / Vercel / GitHub)</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>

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
