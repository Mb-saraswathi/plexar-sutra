export function dataUrlToBlobUrl(dataUrl) {
  try {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
    const bin = atob(parts[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr], { type: mime }));
  } catch (e) {
    return dataUrl;
  }
}

export function downloadDataUrl(dataUrl, filename = 'deliverable') {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function getSavedAvatar(uid) {
  try {
    const map = JSON.parse(localStorage.getItem('plexar_avatars_v1') || '{}');
    return map[uid] || '';
  } catch (e) {
    return '';
  }
}

export function setSavedAvatar(uid, dataUrl) {
  try {
    const map = JSON.parse(localStorage.getItem('plexar_avatars_v1') || '{}');
    if (dataUrl) map[uid] = dataUrl;
    else delete map[uid];
    localStorage.setItem('plexar_avatars_v1', JSON.stringify(map));
  } catch (e) {
    // ignore storage quota errors
  }
}

export function getSeenTaskIds(uid) {
  try {
    const map = JSON.parse(localStorage.getItem('plexar_seen_tasks_v1') || '{}');
    return Array.isArray(map[uid]) ? map[uid] : [];
  } catch (e) {
    return [];
  }
}

export function markTasksAsSeen(uid, ids) {
  try {
    const map = JSON.parse(localStorage.getItem('plexar_seen_tasks_v1') || '{}');
    const set = new Set([...(Array.isArray(map[uid]) ? map[uid] : []), ...ids]);
    map[uid] = Array.from(set);
    localStorage.setItem('plexar_seen_tasks_v1', JSON.stringify(map));
  } catch (e) {
    // ignore storage errors
  }
}

export function parseYouTubeUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return null;

  let url;
  try {
    url = new URL(value.startsWith('http') ? value : `https://${value}`);
  } catch (e) {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  const isYouTube =
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'youtube-nocookie.com';

  if (!isYouTube) return null;

  const parts = url.pathname.split('/').filter(Boolean);
  let videoId = '';
  let listId = url.searchParams.get('list') || '';

  if (host === 'youtu.be' && parts[0]) {
    videoId = parts[0];
  } else if (url.searchParams.get('v')) {
    videoId = url.searchParams.get('v');
  } else if (['embed', 'shorts', 'live', 'v'].includes(parts[0]) && parts[1]) {
    videoId = parts[1];
  }

  // Convert UC... channel ID to UU... uploads playlist so channel uploads play in embed
  if (!videoId && !listId && parts[0] === 'channel' && parts[1]?.startsWith('UC')) {
    listId = `UU${parts[1].slice(2)}`;
  }

  let embedUrl = '';
  if (videoId) {
    const safeId = encodeURIComponent(videoId);
    embedUrl = listId
      ? `https://www.youtube-nocookie.com/embed/${safeId}?list=${encodeURIComponent(listId)}&rel=0`
      : `https://www.youtube-nocookie.com/embed/${safeId}?rel=0`;
  } else if (listId) {
    embedUrl = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0`;
  }

  return {
    isYouTube: true,
    embedUrl,
    originalUrl: url.toString(),
    isChannelHandle: !embedUrl
  };
}
