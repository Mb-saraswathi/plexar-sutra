import { useEffect, useRef, useState } from 'react';
import UserAvatar from '../UserAvatar';
import { getSavedAvatar, setSavedAvatar } from '../../utils/helpers';

export default function ProfileTab({
  currentUser,
  works,
  tasks,
  avatarVersion,
  onAvatarChange,
  onProfileUpdate,
  showToast
}) {
  const [name, setName] = useState(currentUser.name || '');
  const [title, setTitle] = useState(
    currentUser.title || (currentUser.role === 'Admin' ? 'Team Leader' : 'Team Member')
  );
  const [bio, setBio] = useState(currentUser.bio || '');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setName(currentUser.name || '');
    setTitle(currentUser.title || (currentUser.role === 'Admin' ? 'Team Leader' : 'Team Member'));
    setBio(currentUser.bio || '');
  }, [currentUser]);

  const myWorks = works.filter((w) => w.ownerId === currentUser.id);
  const myApproved = myWorks.filter((w) => w.status === 'Approved').length;
  const myTasksDone = tasks.filter((t) => t.assigneeId === currentUser.id && t.status === 'Done').length;
  const hasPhoto = Boolean(getSavedAvatar(currentUser.id));

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setSavedAvatar(currentUser.id, dataUrl);
        onAvatarChange();
        showToast('Profile photo updated!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setSavedAvatar(currentUser.id, '');
    onAvatarChange();
    showToast('Profile photo removed.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onProfileUpdate(currentUser.id, {
        name: name.trim(),
        title: title.trim(),
        bio: bio.trim()
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="tab-profile" className="dash-tab">
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            background: 'linear-gradient(135deg,var(--navy-deep) 0%,var(--navy) 65%,#1B315A 100%)',
            padding: '28px 28px 22px',
            borderBottom: '3px solid var(--gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '18px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div
                className="avatar"
                onClick={() => fileInputRef.current?.click()}
                title="Click to upload profile photo"
                style={{
                  width: '78px',
                  height: '78px',
                  fontSize: '30px',
                  margin: 0,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                  cursor: 'pointer',
                  overflow: 'hidden'
                }}
              >
                <UserAvatar user={currentUser} avatarVersion={avatarVersion} />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ padding: '3px 9px', fontSize: '11px' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload Photo
                </button>
                {hasPhoto && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{
                      padding: '3px 8px',
                      fontSize: '11px',
                      borderColor: 'rgba(252,165,165,0.6)',
                      color: '#FCA5A5'
                    }}
                    onClick={handleRemovePhoto}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 className="serif" style={{ fontSize: '26px', color: 'var(--white)', margin: 0 }}>
                  {currentUser.name}
                </h3>
                <span className="badge badge-gold">
                  {currentUser.role === 'Admin'
                    ? 'Team Leader (Admin)'
                    : currentUser.title || 'Team Member'}
                </span>
              </div>
              <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.78)', marginTop: '4px' }}>
                {currentUser.email}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--gold-light)', marginTop: '4px' }}>
                Member since {currentUser.joined || '2026'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '10px',
                padding: '10px 16px',
                textAlign: 'center',
                minWidth: '86px'
              }}
            >
              <div className="serif" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--gold-light)' }}>
                {myWorks.length}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.72)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em'
                }}
              >
                Uploads
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '10px',
                padding: '10px 16px',
                textAlign: 'center',
                minWidth: '86px'
              }}
            >
              <div className="serif" style={{ fontSize: '22px', fontWeight: 700, color: '#4ADE80' }}>
                {myApproved}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.72)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em'
                }}
              >
                Approved
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '10px',
                padding: '10px 16px',
                textAlign: 'center',
                minWidth: '86px'
              }}
            >
              <div className="serif" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--white)' }}>
                {myTasksDone}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.72)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em'
                }}
              >
                Tasks Done
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '20px 28px', background: 'var(--white)', fontSize: '13.5px', color: 'var(--slate)' }}>
          <strong>Specialization:</strong> {currentUser.bio || 'Plexar Sutra Studio Member'}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Account &amp; Role Details</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Designation / Title</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Team Member • Script Writer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Focus Area / Bio</label>
            <textarea
              className="form-control"
              style={{ minHeight: '80px' }}
              placeholder="Describe your role, focus areas, and responsibilities..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-navy" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </section>
  );
}
