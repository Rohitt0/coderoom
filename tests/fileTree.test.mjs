import test from 'node:test';
import assert from 'node:assert/strict';
import { descendants, filePath, isFolder, parentOf, validateEntry } from '../src/components/coderoom/fileTree.js';

const entries = [
  { id: 'legacy', name: 'main.js' },
  { id: 'src', name: 'src', kind: 'folder', parentId: null },
  { id: 'nested', name: 'utils', kind: 'folder', parentId: 'src' },
  { id: 'code', name: 'helper.js', kind: 'file', parentId: 'nested' },
];
test('legacy room files remain root documents', () => {
  assert.equal(isFolder(entries[0]), false);
  assert.equal(parentOf(entries[0]), null);
  assert.equal(filePath(entries, 'legacy'), 'main.js');
});
test('folder deletion includes nested descendants but not unrelated files', () => {
  assert.deepEqual([...descendants(entries, 'src')].sort(), ['code', 'nested', 'src']);
});
test('moves reject self containment, descendants, missing folders and files as parents', () => {
  for (const parentId of ['src', 'nested', 'code', 'missing']) {
    assert.ok(validateEntry(entries, 'src', parentId, 'src'));
  }
});
test('names cannot collide within a folder but can repeat in different folders', () => {
  assert.ok(validateEntry(entries, 'MAIN.js', null));
  assert.equal(validateEntry(entries, 'main.js', 'src'), '');
  assert.equal(validateEntry(entries, 'main.js', null, 'legacy'), '');
  assert.ok(validateEntry(entries, '../bad', null));
});
test('move retains identity and computes the new breadcrumb without rewriting content', () => {
  const moved = entries.map((entry) => entry.id === 'code' ? { ...entry, parentId: 'src' } : entry);
  assert.equal(filePath(entries, 'code'), 'src / utils / helper.js');
  assert.equal(filePath(moved, 'code'), 'src / helper.js');
});
test('malformed cycles do not hang traversal', () => {
  const cyclic = [{ id: 'a', name: 'a', parentId: 'b' }, { id: 'b', name: 'b', parentId: 'a' }];
  assert.equal(descendants(cyclic, 'a').size, 2);
  assert.equal(filePath(cyclic, 'a'), 'b / a');
});
