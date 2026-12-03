import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FileText,
  Plus,
  Users,
  Code2,
  Play,
  Link as LinkIcon,
  PanelLeft,
  GitBranch,
} from "lucide-react";

import {
  useStorage,
  useOthers,
  useSelf,
  useStatus,
} from "@liveblocks/react/suspense";

import LiveRoom from "@/components/coderoom/LiveRoom";
import CollaborativeEditor from "@/components/coderoom/CollaborativeEditor";
import FileExplorer from "@/components/coderoom/FileExplorer";
import { SharedDocuments } from '@/components/coderoom/SharedDocuments';
import SourceControl from '@/components/coderoom/SourceControl';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { filePath, isFolder } from "@/components/coderoom/fileTree";
import "@/coderoom.css";
import "@/components/coderoom/file-explorer.css";

function getInitials(name = "U") {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function RoomWorkspace() {
  const { roomId } = useParams();

  const files = /** @type {readonly {id: string, name: string, kind?: string, parentId?: string}[]} */ (useStorage((root) => root.files));
  const others = useOthers();
  const self = useSelf();
  const status = useStatus();

  const [activeFileId, setActiveFileId] = useState(null);
  const [showFiles, setShowFiles] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 640px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [showSource, setShowSource] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [fileRequest, setFileRequest] = useState(null);
  const documents = (files || []).filter((file) => !isFolder(file));
  const addFile = () => setFileRequest({ action: 'file', name: '', parentId: null });
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Room link copied");
    } catch {
      setShareMessage("Copy the room link from your address bar.");
    }
  };

  // Automatically select the first file.
  useEffect(() => {
    const available = (files || []).filter((file) => !isFolder(file));
    if (!available.length) {
      setActiveFileId(null);
      return;
    }

    const activeStillExists = available.some((file) => file.id === activeFileId);

    if (!activeStillExists) {
      setActiveFileId(available[0].id);
    }
  }, [files, activeFileId]);

  const handleRun = () => {
    window.dispatchEvent(new CustomEvent("trigger-run-code"));
  };

  const allUsers = [
    ...(self
      ? [
          {
            id: self.id,
            name: self.info?.name || "You",
            avatar: self.info?.avatar,
            color: self.info?.color || "#00E5FF",
            isSelf: true,
          },
        ]
      : []),
    ...others.map((user) => ({
      id: user.connectionId,
      name: user.info?.name || "User",
      avatar: user.info?.avatar,
      color: user.info?.color || "#8E44AD",
      isSelf: false,
    })),
  ];

  const onlineCount = allUsers.length;

  return (
    <div className="cr-workspace">
      <header className="workspace-header">
        <div className="workspace-title">
          <Link to="/" className="cr-brand" aria-label="CodeRoom home">
            <Code2 size={22} />
            CodeRoom.
          </Link>
          <div className="room-details">
            <small>Shared room</small>
            <code title={roomId}>{roomId}</code>
          </div>
        </div>
        <div className="workspace-tools">
          <button className="workspace-button" onClick={() => setShowSource(v => !v)} aria-expanded={showSource} aria-label="Source control"><GitBranch size={14} /><span className="source-control-label">Source control</span></button>
          <span className={`connection ${status}`} role="status">
            {status}
          </span>
          <button
            className="workspace-button"
            onClick={copyLink}
            aria-label="Copy room link"
          >
            <LinkIcon size={14} />
            <span className="share-label">Copy link</span>
          </button>
          <button
            className="workspace-button run"
            onClick={handleRun}
            disabled={!activeFileId}
          >
            <Play size={13} />
            Run code
          </button>
        </div>
        {shareMessage && (
          <span className="workspace-message" role="status">
            {shareMessage}
          </span>
        )}
      </header>
      <div className="workspace-main">
        <PanelGroup direction="horizontal" autoSaveId={compact ? 'coderoom-mobile-widths' : 'coderoom-desktop-widths'} className="workspace-split">
        {(!compact || showFiles) && <Panel tagName="aside" order={1}
          id="workspace-files"
          defaultSize={compact ? 40 : 22} minSize={compact ? 30 : 15} maxSize={compact ? 65 : 45}
          className={`workspace-sidebar ${showFiles ? "is-open" : ""}`}
        >
          <FileExplorer files={files} activeFileId={activeFileId} onOpen={setActiveFileId}
            request={fileRequest} onRequest={setFileRequest} />
          <section className="collaborators" aria-label="Collaborators">
            <span className="tiny-label">Together here · {onlineCount}</span>
            {allUsers.map((user) => (
              <div className="collaborator" key={user.id}>
                <span
                  className="collaborator-avatar"
                  style={{ borderColor: String(user.color) }}
                >
                  {user.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} /> : getInitials(user.name)}
                </span>
                <span className="collaborator-name">
                  {user.name}
                  {user.isSelf ? " (you)" : ""}
                </span>
              </div>
            ))}
          </section>
        </Panel>}
        {(!compact || showFiles) && <PanelResizeHandle className="workspace-resize-handle explorer-resize-handle" aria-label="Resize file explorer" title="Drag to resize explorer · Arrow keys to adjust" hitAreaMargins={{ coarse: 16, fine: 6 }} />}
        <Panel tagName="main" id="workspace-code" order={2} defaultSize={compact ? 60 : 78} minSize={35} className="workspace-editor">
          <div className="file-tabs" aria-label="Open files">
            <button
              className="mobile-files-toggle"
              aria-label="Toggle file explorer"
              aria-controls="workspace-files"
              aria-expanded={showFiles}
              onClick={() => setShowFiles(!showFiles)}
            >
              <PanelLeft size={16} />
            </button>
            {documents.map((file) => (
              <button
                key={file.id}
                title={filePath(files || [], file.id)}
                className={activeFileId === file.id ? "active" : ""}
                aria-current={activeFileId === file.id ? "true" : undefined}
                onClick={() => setActiveFileId(file.id)}
              >
                <FileText size={13} />
                {file.name}
              </button>
            ))}
            <button onClick={addFile} aria-label="Create file">
              <Plus size={15} />
            </button>
          </div>
          {activeFileId && <div className="editor-breadcrumb"><FileText size={12} /> {filePath(files || [], activeFileId)}</div>}
          <div className="editor-body">
            {activeFileId ? (
              <CollaborativeEditor activeFileId={activeFileId} />
            ) : (
              <div className="workspace-empty">
                <Code2 size={30} />
                <p>A little space for your next idea.</p>
                <button className="workspace-button" onClick={addFile}>
                  Create your first file
                </button>
              </div>
            )}
          </div>
        </Panel>
        </PanelGroup>
        {showSource && <SourceControl roomId={roomId} onClose={() => setShowSource(false)} />}
      </div>
      <footer className="workspace-footer">
        <span className={`connection ${status}`}>{status}</span>
        <span>
          <Users size={11} style={{ display: "inline", marginRight: 5 }} />
          {onlineCount} {onlineCount === 1 ? "person" : "people"} in this room
        </span>
        <span>JavaScript + Python · Run output is local to you</span>
      </footer>
    </div>
  );
}

export default function Room() {
  const { roomId } = useParams();

  if (!roomId) {
    return null;
  }

  return (
    <LiveRoom roomId={roomId}>
      <SharedDocuments><RoomWorkspace /></SharedDocuments>
    </LiveRoom>
  );
}
