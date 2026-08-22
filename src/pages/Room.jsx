import React, { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FileText,
  Plus,
  X,
  Home,
  Terminal,
  Users,
  Play,
} from "lucide-react";

const STARTER = [
  {
    id: "file-1",
    name: "main.js",
    content:
      "// Welcome to CodeRoom\nconsole.log('Hello, collaborators');\n",
  },
];

export default function Room() {
  const { roomId } = useParams();

  const [files, setFiles] = useState(STARTER);
  const [activeId, setActiveId] = useState(STARTER[0].id);
  const [output, setOutput] = useState("");

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId),
    [files, activeId]
  );

  const isPython = activeFile?.name
    .toLowerCase()
    .endsWith(".py");

  const addFile = () => {
    const name = window.prompt("Enter file name:");

    if (!name) return;

    const f = {
      id: `file-${Date.now()}`,
      name,
      content: "",
    };

    setFiles((p) => [...p, f]);
    setActiveId(f.id);
  };

  const deleteFile = (id) => {
    setFiles((p) => p.filter((f) => f.id !== id));

    if (activeId === id) {
      const remaining = files.filter((f) => f.id !== id);
      setActiveId(remaining[0]?.id || null);
    }
  };

  const updateContent = (val) => {
    setFiles((p) =>
      p.map((f) =>
        f.id === activeId
          ? { ...f, content: val }
          : f
      )
    );
  };

  const runCode = () => {
    if (!activeFile) return;

    const code = activeFile.content;
    const logs = [];

    try {
      if (isPython) {
        setOutput(
          "Python execution requires the Pyodide runtime (not bundled in this build)."
        );
        return;
      }

      const customConsole = {
        log: (...args) =>
          logs.push(
            args
              .map((a) =>
                typeof a === "object"
                  ? JSON.stringify(a)
                  : String(a)
              )
              .join(" ")
          ),
      };

      const exec = new Function(
        "console",
        `const print = console.log;\n${code}`
      );

      exec(customConsole);

      setOutput(
        logs.join("\n") || "JS executed successfully."
      );
    } catch (err) {
      setOutput(
        `Error: ${err?.message || String(err)}`
      );
    }
  };

  const lineCount = activeFile
    ? activeFile.content.split("\n").length
    : 0;

  return (
    <div className="relative h-screen w-full bg-background text-foreground overflow-hidden flex">
      {/* Ambient glows */}
      <div className="absolute top-[-10%] left-[-5%] w-[420px] h-[420px] rounded-full bg-quartz/15 blur-[120px] pointer-events-none" />

      <div className="absolute bottom-[-10%] right-[-5%] w-[420px] h-[420px] rounded-full bg-ion/10 blur-[130px] pointer-events-none" />

      {/* =====================================================
          DESKTOP ACTIVITY RAIL
          ===================================================== */}
      <div className="hidden sm:flex relative z-20 w-14 shrink-0 border-r border-hairline bg-surface/60 flex-col items-center py-5 gap-5">
        <Link
          to="/"
          className="text-foreground hover:text-ion transition-colors"
          aria-label="Home"
        >
          <Home size={20} />
        </Link>

        <div className="h-px w-6 bg-hairline" />

        <button
          onClick={addFile}
          className="text-muted-foreground hover:text-ion transition-colors"
          aria-label="New file"
        >
          <Plus size={20} />
        </button>

        <div className="mt-auto flex -space-x-2">
          {["A", "K"].map((s, i) => (
            <span
              key={s}
              className="w-6 h-6 rounded-full border border-hairline grid place-items-center text-[10px] font-mono animate-pulse-soft"
              style={{
                background:
                  i === 0
                    ? "#00E5FF22"
                    : "#8E44AD22",
                color:
                  i === 0
                    ? "#00E5FF"
                    : "#8E44AD",
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================
          DESKTOP FILE EXPLORER
          ===================================================== */}
      <aside className="hidden sm:flex relative z-20 w-60 shrink-0 border-r border-hairline bg-surface/40 flex-col">
        <div className="px-5 py-5 border-b border-hairline">
          <span className="font-mono text-[11px] tracking-[0.25em] text-muted-foreground">
            EXPLORER
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-2 px-2 flex flex-col gap-1">
          {files.map((f) => (
            <div
              key={f.id}
              onClick={() => setActiveId(f.id)}
              className={`group flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer text-sm transition-colors ${
                activeId === f.id
                  ? "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:bg-foreground/5"
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <FileText
                  size={15}
                  className="opacity-60 shrink-0"
                />

                <span className="truncate">
                  {f.name}
                </span>
              </div>

              <X
                size={13}
                className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFile(f.id);
                }}
              />
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-hairline">
          <button
            onClick={runCode}
            className="w-full bg-ion text-ion-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded-md hover:opacity-90 transition-opacity"
          >
            Run Code
          </button>
        </div>
      </aside>

      {/* =====================================================
          MAIN WORKSPACE
          ===================================================== */}
      <main className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* ===================================================
            MOBILE HEADER
            =================================================== */}
        <header className="sm:hidden h-14 shrink-0 border-b border-hairline bg-surface/80 backdrop-blur-md flex items-center px-3 gap-2">
          <Link
            to="/"
            className="shrink-0 w-9 h-9 rounded-lg grid place-items-center text-muted-foreground hover:text-ion"
            aria-label="Home"
          >
            <Home size={18} />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] tracking-widest text-muted-foreground/60">
                ROOM
              </span>

              <span className="font-mono text-xs text-foreground truncate">
                {roomId}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Users size={14} />

            <span className="font-mono text-[10px]">
              2
            </span>
          </div>

          <button
            onClick={addFile}
            className="shrink-0 w-9 h-9 rounded-lg grid place-items-center bg-foreground/5 text-muted-foreground hover:text-ion"
            aria-label="New file"
          >
            <Plus size={18} />
          </button>

          <button
            onClick={runCode}
            className="shrink-0 w-9 h-9 rounded-lg grid place-items-center bg-ion text-ion-foreground"
            aria-label="Run code"
          >
            <Play size={16} fill="currentColor" />
          </button>
        </header>

        {/* ===================================================
            DESKTOP HEADER
            =================================================== */}
        <header className="hidden sm:flex h-14 shrink-0 items-center justify-between border-b border-hairline px-6">
          <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
            <span className="tracking-widest text-muted-foreground/70">
              ROOM CODE
            </span>

            <span className="text-foreground tracking-tight select-all">
              {roomId}
            </span>

            {isPython && (
              <span className="text-ion/70 text-[10px] ml-4">
                Python loads when you run the file
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <Users size={14} />

            <span className="font-mono">
              2 live
            </span>
          </div>
        </header>

        {/* ===================================================
            MOBILE FILE BAR
            =================================================== */}
        <div className="sm:hidden shrink-0 border-b border-hairline bg-[#0d0d0f]">
          <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto">
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveId(f.id)}
                className={`
                  shrink-0
                  flex items-center gap-2
                  px-3 py-1.5
                  rounded-md
                  text-xs
                  font-mono
                  transition-colors
                  ${
                    activeId === f.id
                      ? "bg-foreground/10 text-foreground"
                      : "text-muted-foreground"
                  }
                `}
              >
                <FileText size={13} />

                <span>
                  {f.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ===================================================
            EMPTY STATE
            =================================================== */}
        {!activeFile ? (
          <div className="flex-1 grid place-items-center text-muted-foreground text-xs uppercase tracking-widest font-mono px-6 text-center">
            Create or select a file to start coding.
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* =================================================
                CODE EDITOR
                ================================================= */}
            <div className="flex-1 flex min-h-0 bg-[#101013]">
              {/* Line numbers */}
              <div className="shrink-0 w-10 sm:w-12 py-3 text-right font-mono text-[11px] sm:text-xs text-muted-foreground/40 select-none border-r border-hairline">
                {Array.from({
                  length: lineCount,
                }).map((_, i) => (
                  <div
                    key={i}
                    className="pr-2 sm:pr-3 leading-6"
                  >
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Editor */}
              <textarea
                value={activeFile.content}
                onChange={(e) =>
                  updateContent(e.target.value)
                }
                spellCheck={false}
                className="
                  flex-1
                  w-full
                  min-w-0
                  resize-none
                  bg-transparent
                  text-foreground
                  font-mono
                  text-[13px]
                  sm:text-sm
                  leading-6
                  p-3
                  outline-none
                "
                style={{ tabSize: 2 }}
              />
            </div>

            {/* =================================================
                TERMINAL
                ================================================= */}
            <div className="h-32 sm:h-48 shrink-0 border-t border-hairline bg-[#0c0c0e] p-3 sm:p-4 font-mono text-xs overflow-auto flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <span className="flex items-center gap-2 text-muted-foreground uppercase text-[9px] sm:text-[10px] tracking-widest">
                  <Terminal size={12} />

                  Terminal Output
                </span>

                <span className="text-muted-foreground/60 text-[9px] sm:text-[10px]">
                  {activeFile.name}
                </span>
              </div>

              <pre className="text-ion whitespace-pre-wrap">
                {output || "Waiting for execution..."}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}