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
