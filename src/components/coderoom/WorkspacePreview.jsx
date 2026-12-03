import { useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { Code2, FileText, ArrowUpRight, Terminal } from "lucide-react";

const examples = {
  "hello.js": {
    code: '// A small idea, built together.\nconst team = ["Alex", "Maya"];\n\nfunction welcome(name) {\n  return `Hello, ${name}!`;\n}\n\nteam.forEach(name => {\n  console.log(welcome(name));\n});',
    output: "Hello, Alex!\nHello, Maya!",
  },
  "explore.py": {
    code: '# Explore an idea together.\nteam = ["Alex", "Maya"]\n\nfor name in team:\n    print(f"Hello, {name}!")',
    output: "Hello, Alex!\nHello, Maya!",
  },
};

export default function WorkspacePreview({ onCreate }) {
  const [active, setActive] = useState("hello.js");
  const mount = useRef(null);
  useEffect(() => {
    const view = new EditorView({
      parent: mount.current,
      state: EditorState.create({
        doc: examples[active].code,
        extensions: [
          basicSetup,
          ...(active.endsWith(".js") ? [javascript()] : []),
          oneDark,
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          EditorView.contentAttributes.of({
            "aria-label": "Read-only sample code",
          }),
          EditorView.theme({
            "&": { height: "100%", background: "#111111", fontSize: "13px" },
            ".cm-scroller": {
              fontFamily: '"JetBrains Mono", monospace',
              lineHeight: "1.9",
            },
            ".cm-gutters": {
              background: "#111111",
              color: "#858585",
              border: "none",
            },
            ".cm-content": { padding: "24px 0" },
            ".cm-activeLine,.cm-activeLineGutter": {
              background: "transparent",
            },
          }),
        ],
      }),
    });
    return () => view.destroy();
  }, [active]);
  return (
    <section
      className="product-section cr-wrap"
      aria-labelledby="preview-title"
    >
      <div className="product-heading">
        <div>
          <span className="eyebrow">A CLOSER LOOK</span>
          <h2 id="preview-title">One room. A common thread.</h2>
        </div>
        <p>
          Your files, collaborators, and output in one focused workspace. Follow
          the code, without losing the conversation.
        </p>
      </div>
      <figure className="product-preview">
        <div className="product-toolbar">
          <span>
            <Code2 size={18} />
            CodeRoom{" "}
            <span className="preview-room-name">/ afternoon-ideas</span>
          </span>
          <span className="sample-people">
            <i>A</i>
            <i>M</i>
            <span>Alex & Maya</span>
          </span>
        </div>
        <div className="product-editor-layout">
          <aside>
            <span className="tiny-label">FILES</span>
            {Object.keys(examples).map((name) => (
              <button
                key={name}
                className={name === active ? "active" : ""}
                aria-pressed={name === active}
                onClick={() => setActive(name)}
              >
                <FileText size={14} />
                {name}
              </button>
            ))}
            <div className="sample-presence">
              <span className="tiny-label">COLLABORATORS</span>
              <p>
                <i className="alex-dot" />
                Alex <small>(you)</small>
              </p>
              <p>
                <i className="maya-dot" />
                Maya
              </p>
            </div>
          </aside>
          <div className="product-editor-main">
            <div className="product-tabs">
              {Object.keys(examples).map((name) => (
                <button
                  key={name}
                  onClick={() => setActive(name)}
                  aria-pressed={name === active}
                  className={name === active ? "active" : ""}
                >
                  {name}
                </button>
              ))}
            </div>
            <div ref={mount} className="product-codemirror" />
            <div className="product-terminal">
              <span>
                <Terminal size={13} />
                EXAMPLE OUTPUT
              </span>
              <pre>{examples[active].output}</pre>
            </div>
          </div>
        </div>
        <figcaption>
          <span>Read-only example · Fictional collaborators</span>
          <button onClick={onCreate}>
            Open your own room <ArrowUpRight size={14} />
          </button>
        </figcaption>
      </figure>
    </section>
  );
}
