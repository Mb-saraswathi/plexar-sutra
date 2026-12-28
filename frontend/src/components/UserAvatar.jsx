import { getSavedAvatar } from '../utils/helpers';

export default function UserAvatar({ user, avatarVersion }) {
  // avatarVersion triggers re-render when localStorage avatar changes
  void avatarVersion;
  const hasServerAvatarField = user && Object.prototype.hasOwnProperty.call(user, 'avatar');
  const pic = hasServerAvatarField ? user.avatar : user?.id ? getSavedAvatar(user.id) : '';
  if (pic) {
    return (
      <img
        src={pic}
        alt={user?.name || 'User'}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          borderRadius: '50%'
        }}
      />
    );
  }
  return <>{(user?.name || 'U').charAt(0).toUpperCase()}</>;
}
