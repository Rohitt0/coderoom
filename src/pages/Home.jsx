import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Code2,
  Users,
  Files,
  Play,
  Plus,
  X,
} from "lucide-react";
import "@/coderoom.css";
import WorkspacePreview from "@/components/coderoom/WorkspacePreview";
import ParticleHero from "@/components/coderoom/ParticleHero";

export default function Home() {
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [code, setCode] = useState("");
  const create = () =>
    navigate(`/room/${Math.random().toString(36).substring(2, 9)}`);
  const join = () => dialog.current?.showModal();
  const actions = (
    <div className="room-actions">
      <button className="cr-button primary" onClick={create}>
        Create a room <Plus size={17} />
      </button>
      <button className="cr-button secondary" onClick={join}>
        Join a room <ArrowUpRight size={17} />
      </button>
    </div>
  );
  return (
    <div className="cr-site">
      <main>
        <ParticleHero onCreate={create} onJoin={join} />
        <section id="features" className="cr-section cr-wrap">
          <div className="section-heading">
            <span className="eyebrow">01 / THE WORKSPACE</span>
            <h2>
              Everything you need.
              <br />
              <span>Room to focus.</span>
            </h2>
            <p>
              A shared editor that keeps your code, your people, and your next
              idea close.
            </p>
          </div>
          <div className="feature-grid">
            {[
              {
                Icon: Code2,
                title: "Think in the same code.",
                description:
                  "Edit together in real time. Shared changes stay synchronized as you work through the details.",
                label: "Shared editing",
              },
              {
                Icon: Users,
                title: "Know who’s with you.",
                description:
                  "See collaborators and their cursors, so following a thought feels as natural as sharing a desk.",
                label: "Live presence",
              },
              {
                Icon: Files,
                title: "Keep ideas in order.",
                description:
                  "Create files, switch between them, and remove what you no longer need, all inside your room.",
                label: "File management",
              },
              {
                Icon: Play,
                title: "Give it a run.",
                description:
                  "Run JavaScript or Python in your browser and see the output alongside your code.",
                label: "Browser execution",
              },
            ].map(({ Icon, title, description, label }) => (
              <article key={title}>
                <Icon size={22} strokeWidth={1.4} />
                <span className="tiny-label">{label}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <WorkspacePreview onCreate={create} />
        <section id="how-it-works" className="steps-section">
          <div className="cr-wrap">
            <div className="section-heading">
              <span className="eyebrow">02 / GET TOGETHER</span>
              <h2>
                From a link
                <br />
                <span>to a shared idea.</span>
              </h2>
            </div>
            <ol className="steps">
              {[
                [
                  "Create a room",
                  "Start a fresh space for your next question, experiment, or project.",
                ],
                [
                  "Invite collaborators",
                  "Send your room link to a collaborator. They can also join with its room code.",
                ],
                [
                  "Code together",
                  "Open a file, write a little code, and see where the conversation takes you.",
                ],
              ].map(([title, description], i) => (
                <li key={title}>
                  <span className="step-number">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section id="use-cases" className="cr-section cr-wrap use-section">
          <div className="section-heading">
            <span className="eyebrow">03 / BETTER TOGETHER</span>
            <h2>
              For the moments
              <br />
              <span>two minds help.</span>
            </h2>
          </div>
          <div className="use-list">
            {[
              [
                "Pair programming",
                "Work through a tricky function with someone who sees it differently.",
              ],
              [
                "Debugging together",
                "Trace a surprising result together. Compare ideas, change the code, and run it again.",
              ],
              [
                "Technical mentoring",
                "Make an abstract concept concrete. Walk through an example and explore it side by side.",
              ],
            ].map(([title, copy]) => (
              <article key={title}>
                <h3>
                  {title}
                  <ArrowUpRight size={20} />
                </h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="doorway-cta" aria-labelledby="closing-title">
          <img
            className="doorway-art"
            src="/images/doorway-1920.webp"
            srcSet="/images/doorway-960.webp 960w, /images/doorway-1920.webp 1920w"
            sizes="100vw"
            width="1920"
            height="1080"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <div className="cr-wrap">
            <div className="doorway-copy">
              <span className="eyebrow">MAKE SPACE FOR WHAT'S NEXT</span>
              <h2 id="closing-title">
                Your next idea
                <br />
                starts here.
              </h2>
              <p>Open a room, bring your team, and build something together.</p>
              {actions}
            </div>
          </div>
        </section>
      </main>
      <footer className="cr-footer cr-wrap">
        <a className="cr-brand" href="#">
          <Code2 size={20} /> CodeRoom.
        </a>
        <nav aria-label="Footer navigation">
          <a href="#features">Workspace</a>
          <a href="#how-it-works">How it works</a>
          <a href="#use-cases">Use cases</a>
        </nav>
        <a
          href="https://github.com/Rohitt0/coderoom"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={14} />
        </a>
        <span className="footer-copyright">
          © {new Date().getFullYear()} CodeRoom
        </span>
      </footer>
      <dialog
        ref={dialog}
        className="join-dialog"
        aria-labelledby="join-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current.close();
        }}
      >
        <button
          className="dialog-close"
          aria-label="Close join dialog"
          onClick={() => dialog.current.close()}
        >
          <X size={20} />
        </button>
        <span className="eyebrow">WELCOME BACK</span>
        <h2 id="join-title">A room for you.</h2>
        <p>Enter the room code shared by your collaborator.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim())
              navigate(`/room/${encodeURIComponent(code.trim())}`);
          }}
        >
          <label htmlFor="room-code">Room code</label>
          <input
            id="room-code"
            autoFocus
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. afternoon-code"
            autoComplete="off"
          />
          <button className="cr-button primary" disabled={!code.trim()}>
            Join room <ArrowRight size={17} />
          </button>
        </form>
      </dialog>
    </div>
  );
}
