export function importedEntries(snapshot, uuid = () => crypto.randomUUID()) {
  const root = { id: uuid(), name: snapshot.repository.split('/')[1], kind: 'folder', parentId: null };
  const entries = [root], texts = [], folders = new Map([['', root.id]]);
  for (const file of snapshot.files) {
    const parts = file.path.split('/');
    let parentId = root.id, path = '';
    for (const name of parts.slice(0, -1)) {
      path = path ? `${path}/${name}` : name;
      if (!folders.has(path)) { const id = uuid(); folders.set(path, id); entries.push({ id, name, kind: 'folder', parentId }); }
      parentId = folders.get(path);
    }
    const id = uuid();
    entries.push({ id, name: parts.at(-1), kind: 'file', parentId, imported: true });
    texts.push({ id, content: file.content });
  }
  return { rootId: root.id, entries, texts };
}
export function roomFiles(entries, rootId, doc) {
  if (!entries.some(e => e.id === rootId)) throw new Error('The imported folder was deleted. Restore it or import into another room before publishing.');
  const result = [];
  for (const entry of entries.filter(e => e.kind !== 'folder')) {
    const names = [entry.name], seen = new Set([entry.id]);
    let parent = entry.parentId;
    while (parent && parent !== rootId) {
      if (seen.has(parent)) throw new Error('A folder cycle must be resolved before publishing.');
      seen.add(parent);
      const folder = entries.find(e => e.id === parent);
      if (!folder) break;
      names.unshift(folder.name); parent = folder.parentId;
    }
    if (parent === rootId) result.push({ path: names.join('/'), content: doc.getText(entry.id).toString() });
  }
  return result.sort((a,b) => a.path.localeCompare(b.path));
}
export function fileChanges(base, files) {
  const a = new Map(base.map(f => [f.path, f.content])), b = new Map(files.map(f => [f.path, f.content]));
  return [...new Set([...a.keys(), ...b.keys()])].sort().flatMap(path => a.get(path) === b.get(path) ? [] : [{ path, status: !a.has(path) ? 'added' : !b.has(path) ? 'deleted' : 'modified', before: a.get(path) ?? '', after: b.get(path) ?? '' }]);
}
// A bounded line diff: retain common prefix/suffix, display the changed region.
export function lineDiff(before, after) {
  const a = before.split('\n'), b = after.split('\n');
  let start = 0, end = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  while (end < a.length - start && end < b.length - start && a[a.length-1-end] === b[b.length-1-end]) end++;
  return [...a.slice(Math.max(0,start-3), start).map(text => ({ type: ' ', text })),
    ...a.slice(start, a.length-end).map(text => ({ type: '-', text })),
    ...b.slice(start, b.length-end).map(text => ({ type: '+', text })),
    ...a.slice(a.length-end, a.length-end+3).map(text => ({ type: ' ', text }))];
}
