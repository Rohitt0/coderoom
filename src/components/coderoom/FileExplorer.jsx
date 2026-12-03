import React, { useState } from 'react';
import { useMutation } from '@liveblocks/react/suspense';
import { ChevronRight, FileCode2, FilePlus2, Folder, FolderOpen, FolderPlus, Pencil, Trash2, FolderInput } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { descendants, filePath, isFolder, parentOf, validateEntry } from './fileTree';
import './file-explorer.css';

export default function FileExplorer({ files, activeFileId, onOpen, request, onRequest }) {
  const entries = files || [];
  const [expanded, setExpanded] = useState(new Set());
  const [selected, setSelected] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropTarget, setDropTarget] = useState(undefined);
  const [message, setMessage] = useState('');
  const selectedEntry = entries.find((e) => e.id === selected);
  const destination = selectedEntry ? (isFolder(selectedEntry) ? selectedEntry.id : parentOf(selectedEntry)) : null;
  const expand = (id) => setExpanded((current) => new Set([...current, id]));
  const begin = (action, entry = null) => {
    setMessage('');
    onRequest({ action, id: entry?.id, name: entry?.name || '', parentId: entry ? parentOf(entry) : destination });
  };

  const commit = useMutation(({ storage }, operation) => {
    const list = /** @type {import('@liveblocks/client').LiveList<{id: string, name: string, kind?: string, parentId?: string}>} */ (storage.get('files'));
    const current = Array.from(list);
    const index = current.findIndex((e) => e.id === operation.id);
    const existing = current[index];
    if (operation.action !== 'file' && operation.action !== 'folder' && !existing) {
      setMessage('This item was removed by a collaborator.');
      return false;
    }
    if (operation.action === 'delete') {
      const ids = descendants(current, existing.id);
      for (let i = list.length - 1; i >= 0; i--) {
        if (ids.has(list.get(i).id)) list.delete(i);
      }
      return true;
    }
    const name = operation.action === 'move' ? existing.name : operation.name.trim();
    const parentId = operation.action === 'rename' ? parentOf(existing) : operation.parentId || null;
    const error = validateEntry(current, name, parentId, existing?.id);
    if (error) { setMessage(error); return false; }
    if (existing) {
      list.set(index, { ...existing, name, parentId });
    } else {
      const id = crypto.randomUUID();
      list.push({ id, name, parentId, kind: operation.action });
      if (operation.action === 'file') onOpen(id);
      else expand(id);
      setSelected(id);
    }
    if (parentId) expand(parentId);
    setMessage('');
    return true;
  }, [onOpen]);

  const drop = (event, parentId) => {
    event.preventDefault();
    event.stopPropagation();
    if (dragged) commit({ action: 'move', id: dragged, parentId });
    setDragged(null);
    setDropTarget(undefined);
  };
  const dragOver = (event, parentId) => {
    if (!dragged) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    setDropTarget(parentId);
  };

  // Orphans are shown at root so concurrent folder deletion never hides a file.
  const effectiveParent = (entry) => entries.some((e) => e.id === parentOf(entry) && isFolder(e)) ? parentOf(entry) : null;
  const renderItems = (parentId, depth = 0, ancestors = new Set()) => entries
    .filter((entry) => effectiveParent(entry) === parentId && !ancestors.has(entry.id))
    .sort((a, b) => Number(isFolder(b)) - Number(isFolder(a)) || a.name.localeCompare(b.name))
    .map((entry) => {
      const folder = isFolder(entry);
      const open = expanded.has(entry.id);
      const target = folder ? entry.id : parentOf(entry);
      return <li key={entry.id}>
        <div className={`explorer-row ${selected === entry.id || activeFileId === entry.id ? 'selected' : ''} ${dropTarget === entry.id ? 'drop-target' : ''}`}
          style={{ paddingLeft: 8 + depth * 16 }} draggable
          onDragStart={(event) => { setDragged(entry.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', entry.id); }}
          onDragEnd={() => { setDragged(null); setDropTarget(undefined); }}
          onDragOver={(event) => dragOver(event, target)} onDrop={(event) => drop(event, target)}>
          <button className="explorer-item" title={filePath(entries, entry.id)}
            aria-expanded={folder ? open : undefined} aria-current={activeFileId === entry.id ? 'true' : undefined}
            onClick={() => {
              setSelected(entry.id);
              if (folder) setExpanded((current) => { const next = new Set(current); if (next.has(entry.id)) next.delete(entry.id); else next.add(entry.id); return next; });
              else onOpen(entry.id);
            }}>
            {folder ? <ChevronRight size={12} className={open ? 'expanded' : ''} /> : <span className="explorer-indent" />}
            {folder ? (open ? <FolderOpen size={16} /> : <Folder size={16} />) : <FileCode2 size={15} />}
            <span>{entry.name}</span>
          </button>
          <div className="explorer-actions">
            <button title="Rename" aria-label={`Rename ${entry.name}`} onClick={() => begin('rename', entry)}><Pencil size={12} /></button>
            <button title="Move" aria-label={`Move ${entry.name}`} onClick={() => begin('move', entry)}><FolderInput size={12} /></button>
            <button title="Delete" aria-label={`Delete ${entry.name}`} onClick={() => begin('delete', entry)}><Trash2 size={12} /></button>
          </div>
        </div>
        {folder && open && <ul>{renderItems(entry.id, depth + 1, new Set([...ancestors, entry.id]))}</ul>}
      </li>;
    });

  return <>
    <div className="sidebar-heading"><span>EXPLORER</span><div className="explorer-toolbar">
      <button title="New file" aria-label="New file" onClick={() => begin('file')}><FilePlus2 size={16} /></button>
      <button title="New folder" aria-label="New folder" onClick={() => begin('folder')}><FolderPlus size={16} /></button>
    </div></div>
    <div className={`explorer-root ${dropTarget === null ? 'drop-target' : ''}`} onDragOver={(event) => dragOver(event, null)} onDrop={(event) => drop(event, null)}>
      <button onClick={() => setSelected(null)} title="Select root folder"><FolderOpen size={14} /> ROOM FILES <span>{entries.filter((e) => !isFolder(e)).length}</span></button>
    </div>
    <div className="explorer-scroll" onDragOver={(event) => dragOver(event, null)} onDrop={(event) => drop(event, null)}>
      <ul className="explorer-tree" aria-label="Room files and folders">{renderItems(null)}</ul>
      {!entries.length && <p className="explorer-hint">Your workspace is empty. Add a file or folder to begin.</p>}
    </div>
    <p className="explorer-hint">Drag items into folders. Use Move for keyboard or touch.</p>
    {!request && message && <p className="explorer-error" role="alert">{message}</p>}
    <DialogPrimitive.Root open={!!request} onOpenChange={(open) => { if (!open) { onRequest(null); setMessage(''); } }}>
      <DialogPrimitive.Portal><DialogPrimitive.Overlay className="explorer-overlay" />
      <DialogPrimitive.Content className="explorer-dialog">
        <div className="explorer-dialog-heading"><DialogPrimitive.Title>{request?.action === 'delete' ? 'Delete item' : request?.action === 'move' ? 'Move item' : request?.action === 'rename' ? 'Rename item' : `New ${request?.action || 'file'}`}</DialogPrimitive.Title>
          <DialogPrimitive.Description>{request?.action === 'delete' ? `Delete “${request.name}”${isFolder(entries.find((e) => e.id === request.id) || {}) ? ' and everything inside it' : ''}? This affects everyone in the room.` : 'Changes are shared with everyone in this room.'}</DialogPrimitive.Description>
        </div>
        {request && <form onSubmit={(event) => { event.preventDefault(); if (commit(request)) onRequest(null); }}>
          {['file', 'folder', 'rename'].includes(request.action) && <label>Name<input autoFocus value={request.name} maxLength={120} placeholder={request.action === 'folder' ? 'src' : 'index.js'} onChange={(event) => onRequest({ ...request, name: event.target.value })} /></label>}
          {['file', 'folder', 'move'].includes(request.action) && <label>Destination<select value={request.parentId || ''} onChange={(event) => onRequest({ ...request, parentId: event.target.value || null })}>
            <option value="">Room root</option>
            {entries.filter((entry) => isFolder(entry) && !descendants(entries, request.id).has(entry.id)).map((entry) => <option key={entry.id} value={entry.id}>{filePath(entries, entry.id)}</option>)}
          </select></label>}
          {message && <p className="explorer-error" role="alert">{message}</p>}
          <div className="explorer-dialog-actions"><button type="button" className="workspace-button" onClick={() => { onRequest(null); setMessage(''); }}>Cancel</button><button className={`workspace-button ${request.action === 'delete' ? 'danger' : 'run'}`} type="submit">{request.action === 'delete' ? 'Delete' : request.action === 'move' ? 'Move' : 'Save'}</button></div>
        </form>}
      </DialogPrimitive.Content></DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  </>;
}
