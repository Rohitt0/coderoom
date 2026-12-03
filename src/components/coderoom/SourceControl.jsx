import { useEffect, useState } from 'react';
import { useMutation, useStorage } from '@liveblocks/react/suspense';
import { authServer } from '@/lib/githubAuth';
import { useSharedDocuments } from './SharedDocuments';
import { fileChanges, importedEntries, lineDiff, roomFiles } from '@/lib/repositoryFiles';
import './source-control.css';

async function request(path, body) {
  const response = await fetch(`${authServer}/api/github${path}`, { credentials: 'include', method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(120000) });
  const data = await response.json().catch(() => null);
  if (!data) throw new Error('The repository service returned an invalid response. Check the backend deployment and retry.');
  if (!response.ok) throw new Error(data.error + (data.partial ? ` Branch ${data.branch} exists at ${data.commit}. Retry the same reviewed snapshot to finish opening the PR.` : ''));
  return data;
}
export default function SourceControl({ roomId, onClose }) {
  const files = useStorage(root => root.files);
  const connection = useStorage(root => root.repository);
  const { doc } = useSharedDocuments();
  const [status, setStatus] = useState(null), [repos, setRepos] = useState([]), [branches, setBranches] = useState([]);
  const [repo, setRepo] = useState(''), [branch, setBranch] = useState('');
  const [baseline, setBaseline] = useState(null), [review, setReview] = useState(null);
  const [message, setMessage] = useState(''), [newBranch, setNewBranch] = useState(`coderoom/session-${crypto.randomUUID().slice(0,8)}`);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [result, setResult] = useState(null);
  const [stale, setStale] = useState(false);
  const returnTo = `/room/${roomId}`;
  async function act(fn) { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(e.message || 'Connection failed. Retry shortly.'); } finally { setBusy(false); } }
  async function refresh() {
    const next = await request('/status'); setStatus(next);
    if (next.connected) { setRepos((await request('/repositories')).repositories); if (connection) setBaseline(await request(`/snapshots/${connection.snapshotId}`)); }
  }
  useEffect(() => { act(refresh); }, [connection?.snapshotId]);
  useEffect(() => { const changed = () => setStale(true); doc.on('update', changed); return () => doc.off('update', changed); }, [doc]);
  useEffect(() => { setStale(true); }, [files]);
  const insert = useMutation(({ storage }, snapshot, imported) => {
    if (storage.get('repository')) throw new Error('This room already has a repository. Use a new room for another import.');
    const list = storage.get('files');
    // Existing files are retained. Avoid a duplicate top-level folder name.
    const names = new Set(Array.from(list).filter(e => !e.parentId).map(e => e.name));
    let name = imported.entries[0].name, index = 2;
    while (names.has(name)) name = `${imported.entries[0].name}-${index++}`;
    imported.entries[0].name = name;
    doc.transact(() => { for (const text of imported.texts) doc.getText(text.id).insert(0, text.content); });
    for (const entry of imported.entries) list.push(entry);
    storage.set('repository', { snapshotId: snapshot.id, rootId: imported.rootId, repository: snapshot.repository, branch: snapshot.branch });
  }, [doc]);
  const delta = review && baseline ? fileChanges(baseline.files, review) : [];
  return <section className="source-control" aria-label="Source control">
    <header><h2>Source control</h2><button onClick={onClose} aria-label="Close source control">×</button></header>
    <p>Room edits stay in CodeRoom. GitHub changes are published only when you review and submit them.</p>
    {error && <p role="alert" className="source-error">{error}</p>}
    {new URLSearchParams(window.location.search).get('github') && <p role="status">{new URLSearchParams(window.location.search).get('github') === 'connected' ? 'GitHub repositories authorized. Select repositories in the GitHub App installation, then refresh.' : 'Repository authorization did not finish. Use the same GitHub account as your CodeRoom sign-in and retry.'}</p>}
    <button disabled={busy} onClick={() => act(refresh)}>{busy ? 'Working…' : 'Refresh connection'}</button>
    {!status?.user ? <a href={`/login?returnTo=${encodeURIComponent(returnTo)}`}>Sign in with GitHub to connect repositories</a> : <>
      <p>GitHub account: <strong>{status.user.username}</strong></p>
      {!status.configured ? <p>Repository integration needs server configuration. Your room remains available.</p> : <>
        <a href={`${authServer}/api/github/connect?returnTo=${encodeURIComponent(returnTo)}`}>{status.connected ? 'Renew repository authorization' : 'Authorize repository access'}</a>
        <a href={`${authServer}/api/github/install`} target="_blank" rel="noreferrer">Select repositories on GitHub ↗</a>
        {status.connected && <button disabled={busy} onClick={() => act(async () => { await request('/disconnect', {}); setStatus({ ...status, connected: false }); setRepos([]); setBaseline(null); setReview(null); })}>Disconnect repository access</button>}
      </>}
    </>}
    {status?.connected && !connection && <>
      <label>Repository<select value={repo} disabled={busy} onChange={e => { const id = e.target.value; setRepo(id); setBranches([]); setBranch(''); if (id) act(async () => { const data = await request(`/repositories/${id}/branches`); setBranches(data.branches); setBranch(data.branches[0] || ''); }); }}><option value="">Choose a repository</option>{repos.map(r => <option key={r.id} value={r.id}>{r.full_name}</option>)}</select></label>
      <label>Branch<select value={branch} disabled={busy} onChange={e => setBranch(e.target.value)}><option value="">Choose a branch</option>{branches.map(b => <option key={b}>{b}</option>)}</select></label>
      <p>Import adds a folder to this shared room. Anyone with the room link can read and edit the imported files. Import private code only into rooms you trust.</p>
      <button disabled={busy || !repo || !branch} onClick={() => act(async () => { const snapshot = await request('/import', { repositoryId: repo, branch }); insert(snapshot, importedEntries(snapshot)); setBaseline(snapshot); })}>Import into shared room</button>
    </>}
    {connection && <>
      <h3>{connection.repository}</h3><p>Base: {connection.branch}. Only files inside the imported folder are included. Moving a file out counts as a deletion.</p>
      {baseline?.skipped?.length > 0 && <details><summary>{baseline.skipped.length} files skipped and preserved on GitHub</summary><pre>{baseline.skipped.join('\n')}</pre></details>}
      <button disabled={busy || !baseline || !status?.connected} onClick={() => act(async () => { setReview(roomFiles(files, connection.rootId, doc)); setResult(null); setStale(false); })}>Review current changes</button>
      {review && <>
        <p>{delta.length} changed files{stale ? ' · Room changed since this review. Review again before publishing.' : ''}</p>
        {delta.map(change => <details key={change.path}><summary>{change.status.toUpperCase()} · {change.path}</summary><pre aria-label={`Diff for ${change.path}`}>{lineDiff(change.before, change.after).map((line, i) => <span className={line.type === '+' ? 'diff-add' : line.type === '-' ? 'diff-remove' : ''} key={i}>{line.type} {line.text}{'\n'}</span>)}</pre></details>)}
        <label>New branch<input value={newBranch} onChange={e => setNewBranch(e.target.value)} disabled={busy} /></label>
        <label>Commit message<textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} disabled={busy} /></label>
        <p>Publish as <strong>{status?.user?.username}</strong>. This account will be the commit author and committer. Other collaborators are not automatically credited.</p>
        <button disabled={busy || stale || !delta.length || !message.trim() || !status?.connected} onClick={() => act(async () => setResult(await request('/publish', { snapshotId: connection.snapshotId, files: review, message, branch: newBranch })))}>Publish new branch & open pull request</button>
      </>}
      {result && <p role="status">Published by {result.publisher}. <a href={result.url} target="_blank" rel="noreferrer">Open pull request ↗</a></p>}
    </>}
  </section>;
}
