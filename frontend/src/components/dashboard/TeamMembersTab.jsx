import UserAvatar from '../UserAvatar';
import { getSavedAvatar, setSavedAvatar } from '../../utils/helpers';

export default function TeamMembersTab({
  coreMembers,
  currentUser,
  works,
  avatarVersion,
  onAvatarChange,
  onProfileUpdate,
  onFilterWorkByMember
}) {
  const leader = coreMembers.find((u) => u.role === 'Admin');
  const members = coreMembers.filter((u) => u.role !== 'Admin');

  const leaderUploads = leader ? works.filter((w) => w.ownerId === leader.id).length : 0;
  const totalTeamApproved = works.filter((w) => w.status === 'Approved').length;

  const canManagePhoto = (member) =>
    currentUser && (currentUser.id === member.id || currentUser.role === 'Admin');

  const hasPhoto = (member) => {
    const hasServerField = Object.prototype.hasOwnProperty.call(member, 'avatar');
    return Boolean(hasServerField ? member.avatar : getSavedAvatar(member.id));
  };

  const handleRemovePhoto = async (member) => {
    setSavedAvatar(member.id, '');
    if (onAvatarChange) onAvatarChange();
    if (onProfileUpdate) {
      await onProfileUpdate(member.id, { avatar: '' });
    }
  };

  return (
    <section id="tab-team" className="dash-tab">
      {leader && (
        <div className="team-leader-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
            <div
              className="avatar"
              style={{
                width: '104px',
                height: '104px',
                fontSize: '36px',
                margin: 0,
                overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)'
              }}
            >
              <UserAvatar user={leader} avatarVersion={avatarVersion} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 className="serif" style={{ fontSize: '24px', color: 'var(--white)', margin: 0 }}>
                  {leader.name}
                </h3>
                <span className="badge badge-gold">Team Leader &bull; Admin Portal</span>
              </div>
              <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.78)', marginTop: '4px' }}>
                {leader.bio}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--gold-light)', marginTop: '4px' }}>
                {leader.email}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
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
              <div className="serif" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--gold-light)' }}>
                {leaderUploads}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase' }}>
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
              <div className="serif" style={{ fontSize: '20px', fontWeight: 700, color: '#4ADE80' }}>
                {totalTeamApproved}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase' }}>
                Team Approved
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onFilterWorkByMember(leader.name)}
            >
              View Work
            </button>
          </div>
        </div>
      )}

      <div className="team-grid-4">
        {members.map((u) => {
          const uploads = works.filter((w) => w.ownerId === u.id).length;
          const approved = works.filter((w) => w.ownerId === u.id && w.status === 'Approved').length;
          const uploadLabel = uploads === 1 ? '1 Upload' : `${uploads} Uploads`;

          return (
            <div key={u.id} className="team-card">
              <div className="avatar" style={{ overflow: 'hidden' }}>
                <UserAvatar user={u} avatarVersion={avatarVersion} />
              </div>
              <h4>{u.name}</h4>
              <div className="team-role">{u.title || 'Team Member'}</div>
              <p className="team-bio" style={{ marginBottom: '14px' }}>
                {u.bio}
              </p>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom: '12px'
                }}
              >
                <span className="badge badge-navy">{uploadLabel}</span>
                <span className="badge badge-success">{approved} Approved</span>
              </div>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                style={{ width: '100%' }}
                onClick={() => onFilterWorkByMember(u.name)}
              >
                View Deliverables
              </button>
              {canManagePhoto(u) && hasPhoto(u) && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ width: '100%', marginTop: '6px' }}
                  onClick={() => handleRemovePhoto(u)}
                >
                  Remove Photo
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
