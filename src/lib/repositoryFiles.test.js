import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import { importedEntries, roomFiles, fileChanges, lineDiff } from './repositoryFiles.js';
test('imports folders into the existing Yjs file model; rename, addition and deletion appear in review', () => {
  let id=0;
  const baseline=[{path:'src/main.js',content:'hello'},{path:'src/empty.py',content:''}];
  const imported=importedEntries({repository:'owner/repo',files:baseline},()=>String(++id));
  const doc=new Y.Doc(); for(const text of imported.texts)doc.getText(text.id).insert(0,text.content);
  assert.deepEqual(roomFiles(imported.entries,imported.rootId,doc),[baseline[1],baseline[0]]);
  const edited=imported.entries.filter(e=>e.name!=='empty.py').map(e=>e.name==='main.js'?{...e,name:'new.js'}:e);
  const delta=fileChanges(baseline,roomFiles(edited,imported.rootId,doc));
  assert.deepEqual(delta.map(d=>d.status),['deleted','deleted','added']);
  assert.throws(()=>roomFiles([],imported.rootId,doc)); doc.destroy();
});
test('diff retains context and displays removed and added lines', () => {
  const diff=lineDiff('first\nold\nlast','first\nnew\nlast');
  assert.deepEqual(diff.map(l=>l.type),[' ','-','+',' ']);
});
