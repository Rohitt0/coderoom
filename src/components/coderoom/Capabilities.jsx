import React from "react";
import { motion } from "framer-motion";
import { Radio, GitBranch, Play, Save, LockKeyhole, Smartphone } from "lucide-react";

const CAPS = [
  { icon: Radio, title: "Real-time collaboration", desc: "Multiple developers editing the same files simultaneously with live cursor tracking." },
  { icon: GitBranch, title: "Conflict-free editing", desc: "Yjs CRDTs guarantee zero data loss during concurrent edits — no merge conflicts." },
  { icon: Play, title: "Multi-language execution", desc: "Instant execution for JavaScript and Python, right inside the browser." },
  { icon: Save, title: "Persistent storage", desc: "Save progress and resume later, with rooms safely stored in MongoDB." },
  { icon: LockKeyhole, title: "Secure access", desc: "Token-based authentication handshake manages private room entry." },
  { icon: Smartphone, title: "Responsive workspace", desc: "A dark, refined interface optimized for every screen size." },
];

export default function Capabilities() {
  return (
    <section id="capabilities" className="relative py-32 lg:py-44 border-t border-hairline">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-[0.25em] text-ion/80">03 — CAPABILITIES</span>
          <h2 className="mt-5 text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
            Everything the flow state demands.
          </h2>
          <p className="mt-6 text-muted-foreground text-base leading-relaxed">
            A focused instrument set, engineered for the moment ideas become code.
          </p>
        </div>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-hairline">
          {CAPS.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (i % 3) * 0.08 }}
              className="group relative p-8 border-r border-b border-hairline hover:bg-surface/60 transition-colors"
            >
              <div className="text-ion mb-5 transition-transform group-hover:-translate-y-0.5">
                <c.icon size={26} strokeWidth={1.6} />
              </div>
              <h3 className="text-lg font-medium tracking-tight text-foreground">{c.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{c.desc}</p>
              <span className="absolute top-6 right-6 font-mono text-[10px] text-muted-foreground/50 tracking-widest">
                {String(i + 1).padStart(2, "0")}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}