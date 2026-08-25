import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FileText,
  Plus,
  X,
  Home,
  Users,
} from "lucide-react";

import {
  useStorage,
  useMutation,
  useOthers,
  useSelf,
  useStatus,
} from "@liveblocks/react/suspense";

import LiveRoom from "@/components/coderoom/LiveRoom";
import CollaborativeEditor from "@/components/coderoom/CollaborativeEditor";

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

  const files = useStorage((root) => root.files);
  const others = useOthers();
  const self = useSelf();
  const status = useStatus();

  const [activeFileId, setActiveFileId] = useState(null);

  // Automatically select the first file.
  useEffect(() => {
    if (!files?.length) {
      setActiveFileId(null);
      return;
    }

    const activeStillExists = files.some(
      (file) => file.id === activeFileId
    );

    if (!activeStillExists) {
      setActiveFileId(files[0].id);
    }
  }, [files, activeFileId]);

  const addFile = useMutation(({ storage }) => {
    const fileName = window.prompt("Enter file name:");

    if (!fileName?.trim()) {
      return;
    }

    const newFile = {
      id: `file-${Date.now()}`,
      name: fileName.trim(),
    };

    const storageFiles = storage.get("files");

    storageFiles.push(newFile);

    setActiveFileId(newFile.id);
  }, []);

  const deleteFile = useMutation(
    ({ storage }, fileId) => {
      const storageFiles = storage.get("files");

      const index = storageFiles.findIndex(
        (file) => file.id === fileId
      );

      if (index === -1) {
        return;
      }

      const nextIndex = index > 0 ? index - 1 : index + 1;

      storageFiles.delete(index);

      const remainingFiles = Array.from(storageFiles);

      if (remainingFiles.length === 0) {
        setActiveFileId(null);
        return;
      }

      const nextFile =
        remainingFiles[nextIndex] ||
        remainingFiles[0];

      if (activeFileId === fileId) {
        setActiveFileId(nextFile.id);
      }
    },
    [activeFileId]
  );

  const handleRun = () => {
    window.dispatchEvent(
      new CustomEvent("trigger-run-code")
    );
  };

  const allUsers = [
    ...(self
      ? [
          {
            id: self.id,
            name: self.info?.name || "You",
            color:
              self.info?.color || "#00E5FF",
            isSelf: true,
          },
        ]
      : []),
    ...others.map((user) => ({
      id: user.connectionId,
      name: user.info?.name || "User",
      color:
        user.info?.color || "#8E44AD",
      isSelf: false,
    })),
  ];

  const onlineCount = allUsers.length;

  return (
    <div className="relative h-screen w-full bg-[#0a0a0a] text-[#ededed] overflow-hidden flex">
      {/* Desktop activity rail */}
      <div className="hidden sm:flex relative z-20 w-14 shrink-0 border-r border-white/10 bg-white/[0.03] flex-col items-center py-5 gap-5">
        <Link
          to="/"
          className="text-gray-300 hover:text-white transition-colors"
          aria-label="Home"
        >
          <Home size={20} />
        </Link>

        <div className="h-px w-6 bg-white/10" />

        <button
          onClick={addFile}
          className="text-gray-500 hover:text-white transition-colors"
          aria-label="New file"
        >
          <Plus size={20} />
        </button>

        {/* Real online avatars */}
        <div className="mt-auto flex -space-x-2">
          {allUsers.slice(0, 4).map((user) => (
            <span
              key={user.id}
              title={user.name}
              className="grid h-6 w-6 place-items-center rounded-full border border-white/10 text-[9px] font-mono"
              style={{
                backgroundColor: `${user.color}22`,
                color: user.color,
              }}
            >
              {getInitials(user.name)}
            </span>
          ))}
        </div>
      </div>

      {/* Explorer */}
      <aside className="hidden sm:flex relative z-20 w-60 shrink-0 border-r border-white/10 bg-white/[0.02] flex-col">
        <div className="px-5 py-5 border-b border-white/5 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.25em] text-gray-500">
            EXPLORER
          </span>

          <button
            onClick={addFile}
            className="text-gray-600 hover:text-white transition-colors"
            aria-label="New file"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2 px-2">
          {files?.map((file) => (
            <div
              key={file.id}
              onClick={() =>
                setActiveFileId(file.id)
              }
              className={`group flex items-center justify-between rounded-md px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                activeFileId === file.id
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-2 truncate min-w-0">
                <FileText
                  size={15}
                  className="shrink-0 opacity-60"
                />

                <span className="truncate">
                  {file.name}
                </span>
              </div>

              <X
                size={13}
                className="shrink-0 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFile(file.id);
                }}
              />
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleRun}
            disabled={!activeFileId}
            className="w-full rounded-md bg-white py-3 text-xs font-semibold uppercase tracking-widest text-black hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-white transition-colors"
          >
            Run Code
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="h-14 shrink-0 flex items-center justify-between border-b border-white/5 bg-[#121212] px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline font-mono text-[10px] tracking-widest text-gray-600">
              ROOM CODE
            </span>

            <span className="font-mono text-xs text-gray-300 select-all truncate max-w-[180px]">
              {roomId}
            </span>

            <span
              className={`hidden sm:inline text-[10px] font-mono ${
                status === "connected"
                  ? "text-emerald-400"
                  : status === "connecting" ||
                      status === "reconnecting"
                    ? "text-amber-400"
                    : "text-red-400"
              }`}
            >
              {status}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Users size={14} />

            <span className="font-mono">
              {onlineCount}{" "}
              {onlineCount === 1
                ? "live"
                : "live"}
            </span>
          </div>
        </header>

        {/* Mobile file bar */}
        <div className="sm:hidden shrink-0 border-b border-white/5 bg-[#0d0d0f]">
          <div className="flex items-center gap-2 overflow-x-auto px-3 py-2">
            {files?.map((file) => (
              <button
                key={file.id}
                onClick={() =>
                  setActiveFileId(file.id)
                }
                className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs font-mono transition-colors ${
                  activeFileId === file.id
                    ? "bg-white/10 text-white"
                    : "text-gray-500"
                }`}
              >
                <FileText size={13} />
                {file.name}
              </button>
            ))}

            <button
              onClick={addFile}
              className="shrink-0 rounded-md p-1.5 text-gray-500 hover:text-white"
              aria-label="New file"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="min-h-0 flex-1">
          {!activeFileId ? (
            <div className="flex h-full items-center justify-center px-6 text-center font-mono text-xs uppercase tracking-widest text-gray-600">
              Create a file to start coding.
            </div>
          ) : (
            <CollaborativeEditor
              activeFileId={activeFileId}
            />
          )}
        </div>
      </main>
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
      <RoomWorkspace />
    </LiveRoom>
  );
}