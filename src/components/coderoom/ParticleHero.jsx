import { useState } from "react";
import { ArrowUpRight, Code2, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import "./particle-hero.css";

export default function ParticleHero({ onCreate, onJoin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, navigateToLogin, logout } = useAuth();
  const closeMenu = () => setMenuOpen(false);

  return (
    <section className="particle-hero" aria-labelledby="particle-hero-title">
      <img
        className="particle-hero-art"
        src="/images/collaboration-1920.webp"
        srcSet="/images/collaboration-960.webp 960w, /images/collaboration-1920.webp 1920w, /images/collaboration-3840.webp 3840w"
        sizes="(max-width: 600px) 820px, (max-width: 900px) 1103px, 100vw"
        alt=""
        width="3840"
        height="2160"
        fetchPriority="high"
      />
      <div className="particle-hero-guides" aria-hidden="true" />
      <header className="particle-nav">
        <a className="particle-wordmark" href="#" aria-label="CodeRoom home">
          <Code2 size={22} strokeWidth={1.5} aria-hidden="true" />
          CodeRoom
        </a>
        <nav
          id="hero-navigation"
          className={menuOpen ? "is-open" : ""}
          aria-label="Main navigation"
        >
          <a href="#features" onClick={closeMenu}>
            Workspace
          </a>
          <a href="#how-it-works" onClick={closeMenu}>
            How it works
          </a>
          <a href="#use-cases" onClick={closeMenu}>
            Use cases
          </a>
        </nav>
        <button
          className="particle-account"
          onClick={() => (isAuthenticated ? logout() : navigateToLogin())}
        >
          {user?.avatar_url && <img src={user.avatar_url} alt="" width="24" height="24" style={{ borderRadius: '50%' }} />}
          {user?.full_name && <span>{user.full_name}</span>}
          {isAuthenticated ? "Log out" : "Log in"}
          <ArrowUpRight size={13} aria-hidden="true" />
        </button>
        <button
          className="particle-menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="hero-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      <div className="particle-microcopy" aria-hidden="true">
        <span>Different minds.</span>
        <span>One shared workspace.</span>
      </div>
      <div className="particle-content">
        <h1 id="particle-hero-title">
          Great minds, together.
          <br />
          Great code, in sync.
        </h1>
        <div className="particle-intro">
          <p>
            Write, run, and explore code together in one shared room. See
            changes as they happen and build on each other’s ideas.
          </p>
          <div className="particle-actions">
            <button className="particle-create" onClick={onCreate}>
              Create a room <ArrowUpRight size={15} aria-hidden="true" />
            </button>
            <button className="particle-join" onClick={onJoin}>
              Join a room <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
