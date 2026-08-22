import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";

const LINKS = [
  { label: "Product", href: "#lobby" },
  { label: "Collaboration", href: "#collaboration" },
  { label: "Execution", href: "#execution" },
  { label: "GitHub", href: "https://github.com/Rohitt0/coderoom", external: true },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled ? "glass border-b border-hairline" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto max-w-[1400px] px-6 lg:px-10 h-16 flex items-center justify-between">
        <a href="#lobby" className="flex items-center gap-2 font-mono text-sm tracking-tight text-foreground">
          <span className="text-ion">&gt;_</span>
          <span className="font-semibold tracking-[-0.04em]">CODEROOM</span>
        </a>

        <div className="hidden md:flex items-center gap-1 rounded-full border border-hairline bg-surface/60 backdrop-blur-xl px-2 py-1.5">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.external ? "_blank" : undefined}
              rel={l.external ? "noreferrer" : undefined}
              className="group flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-full hover:bg-foreground/5 transition-colors"
            >
              {l.label}
              {l.external && <ArrowUpRight size={12} className="opacity-50 group-hover:opacity-100" />}
            </a>
          ))}
        </div>

        <div className="hidden md:block">
          <a
            href="#lobby"
            className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            Enter Room
          </a>
        </div>

        <button className="md:hidden text-foreground" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden glass border-b border-hairline"
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target={l.external ? "_blank" : undefined}
                  rel={l.external ? "noreferrer" : undefined}
                  onClick={() => setOpen(false)}
                  className="py-3 text-sm text-muted-foreground hover:text-foreground border-b border-hairline/60"
                >
                  {l.label}
                </a>
              ))}
              <a
                href="#lobby"
                onClick={() => setOpen(false)}
                className="mt-3 rounded-full bg-primary text-primary-foreground px-4 py-3 text-center text-sm font-medium"
              >
                Enter Room
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}