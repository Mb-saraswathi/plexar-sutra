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
  onProfileDelete,
  showToast
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser.name || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [title, setTitle] = useState(
    currentUser.title || (currentUser.role === 'Admin' ? 'Team Leader' : 'Team Member')
  );
  const [bio, setBio] = useState(currentUser.bio || '');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setName(currentUser.name || '');
    setEmail(currentUser.email || '');
    setTitle(currentUser.title || (currentUser.role === 'Admin' ? 'Team Leader' : 'Team Member'));
    setBio(currentUser.bio || '');
  }, [currentUser]);

  const myWorks = works.filter((w) => w.ownerId === currentUser.id);
  const myApproved = myWorks.filter((w) => w.status === 'Approved').length;
  const myTasksDone = tasks.filter((t) => t.assigneeId === currentUser.id && t.status === 'Done').length;
  const hasPhoto = Boolean(currentUser.avatar || getSavedAvatar(currentUser.id));

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const size = 400;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setSavedAvatar(currentUser.id, dataUrl);
        onAvatarChange();
        await onProfileUpdate(currentUser.id, { avatar: dataUrl });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = async () => {
    setSavedAvatar(currentUser.id, '');
    onAvatarChange();
    await onProfileUpdate(currentUser.id, { avatar: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onProfileUpdate(currentUser.id, {
        name: name.trim(),
        email: email.trim(),
        title: title.trim(),
        bio: bio.trim()
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setName(currentUser.name || '');
    setEmail(currentUser.email || '');
    setTitle(currentUser.title || (currentUser.role === 'Admin' ? 'Team Leader' : 'Team Member'));
    setBio(currentUser.bio || '');
    setIsEditing(false);
  };

  const handleRemoveProfile = async () => {
    if (
      !window.confirm(
        `Are you sure you want to permanently remove the profile for "${currentUser.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    setRemoving(true);
    try {
      await onProfileDelete(currentUser.id);
    } finally {
      setRemoving(false);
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <div
                onClick={() => fileInputRef.current?.click()}
                title="Click to update profile portrait"
                style={{
                  position: 'relative',
                  width: '140px',
                  height: '140px',
                  borderRadius: '50%',
                  padding: '4px',
                  background: 'linear-gradient(135deg, var(--gold-light) 0%, var(--gold) 100%)',
                  boxShadow: '0 14px 34px rgba(0, 0, 0, 0.42)',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                <div
                  className="avatar"
                  style={{
                    width: '100%',
                    height: '100%',
                    fontSize: '46px',
                    margin: 0,
                    padding: 0,
                    border: '3px solid var(--navy-deep)',
                    overflow: 'hidden'
                  }}
                >
                  <UserAvatar user={currentUser} avatarVersion={avatarVersion} />
                </div>
                <span
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '4px',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--navy-deep)',
                    color: 'var(--gold-light)',
                    border: '2px solid var(--gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    boxShadow: '0 3px 8px rgba(0,0,0,0.4)'
                  }}
                >
                  &#9998;
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ padding: '3px 10px', fontSize: '11px', letterSpacing: '0.02em' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {hasPhoto ? 'Change Photo' : 'Upload Photo'}
                </button>
                {hasPhoto && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{
                      padding: '3px 9px',
                      fontSize: '11px',
                      borderColor: 'rgba(252,165,165,0.55)',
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
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {!isEditing && (
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => setIsEditing(true)}
              >
                Modify Profile
              </button>
            )}
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleRemoveProfile}
              disabled={removing}
            >
              {removing ? 'Removing...' : 'Remove Profile'}
            </button>
          </div>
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
                disabled={!isEditing}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Designation / Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Team Member • Script Writer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!isEditing}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Focus Area / Bio</label>
            <textarea
              className="form-control"
              style={{ minHeight: '80px' }}
              placeholder="Describe your role, focus areas, and responsibilities..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={!isEditing}
            />
          </div>
          {isEditing && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-navy" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
              <button type="button" className="btn btn-outline-dark" onClick={handleCancelEdit}>
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
