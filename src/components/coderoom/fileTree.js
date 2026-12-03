// Missing kind/parentId fields are legacy files in the room root.
export const isFolder = (entry) => entry.kind === 'folder';
export const parentOf = (entry) => entry.parentId || null;

export function descendants(entries, id) {
  const ids = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const entry of entries) {
      if (ids.has(parentOf(entry)) && !ids.has(entry.id)) {
        ids.add(entry.id);
        changed = true;
      }
    }
  }
  return ids;
}

export function validateEntry(entries, name, parentId, id = null) {
  if (!name.trim() || name === '.' || name === '..' || /[\\/\x00-\x1f]/.test(name)) {
    return 'Enter a name without slashes or control characters.';
  }
  if (name.length > 120) return 'Keep names under 121 characters.';
  if (parentId && !entries.some((e) => e.id === parentId && isFolder(e))) {
    return 'That folder no longer exists. Choose another destination.';
  }
  if (entries.some((e) => e.id !== id && parentOf(e) === parentId && e.name.toLowerCase() === name.toLowerCase())) {
    return 'An item with that name already exists in this folder.';
  }
  if (id && descendants(entries, id).has(parentId)) {
    return 'A folder cannot be moved inside itself.';
  }
  return '';
}

export function filePath(entries, id) {
  const parts = [];
  const visited = new Set();
  let entry = entries.find((e) => e.id === id);
  while (entry && !visited.has(entry.id)) {
    parts.unshift(entry.name);
    visited.add(entry.id);
    entry = entries.find((e) => e.id === parentOf(entry));
  }
  return parts.join(' / ');
}
