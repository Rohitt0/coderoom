import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import * as Y from "yjs";

import {
  basicSetup,
  EditorView,
} from "codemirror";

import {
  EditorState,
} from "@codemirror/state";

import {
  javascript,
} from "@codemirror/lang-javascript";

import {
  yCollab,
} from "y-codemirror.next";

import {
  LiveblocksYjsProvider,
} from "@liveblocks/yjs";

import {
  useRoom,
  useSelf,
  useStorage,
  useStatus,
} from "@liveblocks/react/suspense";

import {
  Terminal,
} from "lucide-react";

const DEFAULT_MAIN_CODE =
  "// Welcome to CodeRoom\nconsole.log('Hello, collaborators');\n";

export default function CollaborativeEditor({
  activeFileId,
}) {
  const room = useRoom();
  const status = useStatus();
  const me = useSelf();

  const files = useStorage(
    (root) => root.files
  );

  const [element, setElement] =
    useState(null);

  const [output, setOutput] =
    useState("");

  const [pyodide, setPyodide] =
    useState(null);

  const [yjsLength, setYjsLength] =
    useState(0);

  const editorViewRef =
    useRef(null);

  const ydocRef =
    useRef(null);

  const providerRef =
    useRef(null);

  const ytextRef =
    useRef(null);

  const runCodeRef =
    useRef(null);

  const activeFile = files?.find(
    (file) => file.id === activeFileId
  );

  const activeFileName =
    activeFile?.name || "";

  const isPython =
    activeFileName
      .toLowerCase()
      .endsWith(".py");

  const userName =
    me?.info?.name || "Anonymous";

  const editorRef = useCallback(
    (node) => {
      setElement(node);
    },
    []
  );

  /*
   * Create a Y.Doc and explicitly connect it
   * to the current Liveblocks room.
   *
   * This is the setup used by the Liveblocks
   * CodeMirror + Yjs integration.
   */
  useEffect(() => {
    if (!room || !activeFileId) {
      return;
    }

    /*
     * Clean up any previous editor/provider.
     */
    if (editorViewRef.current) {
      editorViewRef.current.destroy();
      editorViewRef.current = null;
    }

    if (providerRef.current) {
      providerRef.current.destroy();
      providerRef.current = null;
    }

    if (ydocRef.current) {
      ydocRef.current.destroy();
      ydocRef.current = null;
    }

    /*
     * Create one Y.Doc for this editor.
     */
    const ydoc = new Y.Doc();

    /*
     * Connect that Y.Doc directly to Liveblocks.
     */
    const provider =
      new LiveblocksYjsProvider(
        room,
        ydoc
      );

    const ytext =
      ydoc.getText(
        activeFileId
      );

    ydocRef.current = ydoc;
    providerRef.current = provider;
    ytextRef.current = ytext;

    /*
     * Tell Liveblocks/Yjs who we are.
     */
    provider.awareness.setLocalStateField(
      "user",
      {
        name: userName,
        color:
          me?.info?.color ||
          "#00E5FF",
        colorLight:
          `${
            me?.info?.color ||
            "#00E5FF"
          }80`,
      }
    );

    /*
     * Track Yjs changes.
     *
     * If this number changes while typing,
     * CodeMirror -> Yjs is working.
     */
    const handleYChange = () => {
      setYjsLength(
        ytext.length
      );

      console.log(
        "[CodeRoom] Yjs changed:",
        {
          room: room.id,
          file: activeFileId,
          length: ytext.length,
          text: ytext.toString(),
        }
      );
    };

    ytext.observe(
      handleYChange
    );

    /*
     * Initialize the default file after
     * the provider has synchronized.
     */
    const initializeSharedText = () => {
      console.log(
        "[CodeRoom] Yjs synced:",
        {
          room: room.id,
          file: activeFileId,
          length: ytext.length,
        }
      );

      setYjsLength(
        ytext.length
      );

      if (
        ytext.length === 0 &&
        activeFileName === "main.js"
      ) {
        ydoc.transact(() => {
          ytext.insert(
            0,
            DEFAULT_MAIN_CODE
          );
        });

        console.log(
          "[CodeRoom] Initialized shared main.js"
        );
      }
    };

    if (provider.synced) {
      initializeSharedText();
    } else {
      provider.on(
        "synced",
        initializeSharedText
      );
    }

    /*
     * Create CodeMirror only after we have
     * the shared Y.Text.
     */
    if (element) {
      const undoManager =
        new Y.UndoManager(
          ytext
        );

      const state =
        EditorState.create({
          /*
           * IMPORTANT:
           * Start CodeMirror from the current
           * shared Y.Text contents.
           */
          doc: ytext.toString(),

          extensions: [
            basicSetup,

            javascript(),

            yCollab(
              ytext,
              provider.awareness,
              {
                undoManager,
              }
            ),

            EditorView.theme({
              "&": {
                height: "100%",
                width: "100%",
                background:
                  "#101013",
                color:
                  "#e3e3e3",
              },

              ".cm-editor": {
                height: "100%",
              },

              ".cm-scroller": {
                overflow: "auto",
                fontFamily:
                  "monospace",
                fontSize:
                  "14px",
              },

              ".cm-content": {
                minHeight:
                  "100%",
                padding:
                  "12px 0",
              },

              ".cm-line": {
                paddingLeft:
                  "4px",
              },

              ".cm-gutters": {
                background:
                  "#101013",
                color: "#555",
                borderRight:
                  "1px solid rgba(255,255,255,0.05)",
              },

              ".cm-cursor": {
                borderLeftColor:
                  "#ffffff",
              },

              ".cm-selectionBackground": {
                background:
                  "rgba(0,229,255,0.16)",
              },

              "&.cm-focused": {
                outline:
                  "none",
              },
            }),
          ],
        });

      const view =
        new EditorView({
          state,
          parent: element,
        });

      editorViewRef.current =
        view;

      console.log(
        "[CodeRoom] CodeMirror connected:",
        {
          room: room.id,
          file: activeFileId,
          yjsLength:
            ytext.length,
        }
      );

      /*
       * Clean up UndoManager when the editor
       * is destroyed.
       */
      const originalDestroy =
        view.destroy.bind(view);

      view.destroy = () => {
        undoManager.destroy();
        originalDestroy();
      };
    }

    return () => {
      ytext.unobserve(
        handleYChange
      );

      provider.off(
        "synced",
        initializeSharedText
      );

      if (editorViewRef.current) {
        editorViewRef.current.destroy();
        editorViewRef.current = null;
      }

      provider.destroy();
      ydoc.destroy();

      providerRef.current = null;
      ydocRef.current = null;
      ytextRef.current = null;
    };
  }, [
    room,
    room?.id,
    element,
    activeFileId,
    activeFileName,
    userName,
    me?.info?.color,
  ]);

  /*
   * Lazy-load Pyodide.
   */
  const loadPython = async () => {
    if (pyodide) {
      return pyodide;
    }

    if (!window.loadPyodide) {
      await new Promise(
        (resolve, reject) => {
          const existing =
            document.querySelector(
              'script[data-pyodide-loader="true"]'
            );

          if (existing) {
            existing.addEventListener(
              "load",
              resolve,
              { once: true }
            );

            existing.addEventListener(
              "error",
              () =>
                reject(
                  new Error(
                    "Failed to load Pyodide."
                  )
                ),
              { once: true }
            );

            return;
          }

          const script =
            document.createElement(
              "script"
            );

          script.src =
            "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";

          script.async = true;

          script.dataset.pyodideLoader =
            "true";

          script.onload =
            resolve;

          script.onerror =
            () =>
              reject(
                new Error(
                  "Failed to load Pyodide."
                )
              );

          document.head.appendChild(
            script
          );
        }
      );
    }

    const py =
      await window.loadPyodide({
        indexURL:
          "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/",
      });

    setPyodide(py);

    return py;
  };

  /*
   * Run shared code.
   */
  const runCode = async () => {
    if (!activeFileId) {
      return;
    }

    const ydoc =
      ydocRef.current;

    if (!ydoc) {
      setOutput(
        "Yjs document is not ready."
      );
      return;
    }

    const code =
      ydoc
        .getText(activeFileId)
        .toString();

    const logs = [];

    try {
      if (isPython) {
        setOutput(
          "Loading Python..."
        );

        const py =
          await loadPython();

        py.setStdout({
          batched: (message) => {
            logs.push(
              String(message)
            );
          },
        });

        await py.runPythonAsync(
          code
        );

        setOutput(
          logs.join("\n") ||
            "Python executed."
        );

        return;
      }

      const customConsole = {
        log: (...args) => {
          logs.push(
            args
              .map((value) => {
                if (
                  typeof value ===
                  "object"
                ) {
                  try {
                    return JSON.stringify(
                      value
                    );
                  } catch {
                    return String(
                      value
                    );
                  }
                }

                return String(
                  value
                );
              })
              .join(" ")
          );
        },
      };

      const execute =
        new Function(
          "console",
          `const print = console.log;\n${code}`
        );

      execute(
        customConsole
      );

      setOutput(
        logs.join("\n") ||
          "JS executed successfully."
      );
    } catch (error) {
      setOutput(
        `${
          isPython
            ? "Python Error"
            : "Error"
        }: ${
          error?.message ||
          String(error)
        }`
      );
    }
  };

  runCodeRef.current =
    runCode;

  /*
   * Global Run Code button.
   */
  useEffect(() => {
    const handler = () => {
      runCodeRef.current?.();
    };

    window.addEventListener(
      "trigger-run-code",
      handler
    );

    return () => {
      window.removeEventListener(
        "trigger-run-code",
        handler
      );
    };
  }, []);

  return (
    <div className="flex h-full flex-col bg-[#101013]">
      {/* Editor */}
      <div className="relative min-h-0 flex-1">
        <div
          ref={editorRef}
          className="absolute inset-0"
        />
      </div>

      {/* Terminal */}
      <div className="h-32 sm:h-48 shrink-0 border-t border-white/5 bg-[#0c0c0e] p-3 sm:p-4 font-mono text-xs overflow-auto">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-gray-500">
            <Terminal size={12} />
            Terminal Output
          </span>

          <span className="text-[10px] text-gray-600">
            {activeFileName}
          </span>
        </div>

        <div className="mb-2 flex items-center gap-3 text-[9px] uppercase tracking-widest">
          <span
            className={
              status === "connected"
                ? "text-emerald-400"
                : status ===
                      "connecting" ||
                    status ===
                      "reconnecting"
                  ? "text-amber-400"
                  : "text-red-400"
            }
          >
            Liveblocks: {status}
          </span>

          <span className="text-gray-600">
            Yjs chars: {yjsLength}
          </span>

          <span className="text-gray-600">
            {userName}
          </span>
        </div>

        <pre className="whitespace-pre-wrap text-green-400">
          {output ||
            "Waiting for execution..."}
        </pre>
      </div>
    </div>
  );
}