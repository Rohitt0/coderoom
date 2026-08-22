import React from "react";
import { motion } from "framer-motion";
import { Radio, GitBranch, Zap } from "lucide-react";

const CODE_LINES = [
  { t: "function build(room) {", c: "text-quartz" },
  { t: "  const team = room.connect();", c: "text-foreground/80" },
  { t: "  team.on('cursor', sync);", c: "text-foreground/80" },
  { t: "  return team.compile();", c: "text-ion" },
  { t: "}", c: "text-quartz" },
];

const CURSORS = [
  { name: "Aria", color: "#00E5FF", top: "18%", left: "42%" },
  { name: "Kai", color: "#8E44AD", top: "46%", left: "64%" },
];

export default function FlowDemo() {
  return (
    <section id="collaboration" className="relative py-32 lg:py-44">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs tracking-[0.25em] text-ion/80">02 — COLLABORATION</span>
            <h2 className="mt-5 text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
              A shared canvas where <span className="text-gradient-ion">thoughts land instantly.</span>
            </h2>
            <p className="mt-6 text-muted-foreground text-base leading-relaxed max-w-md">
              Live cursors trace your team like a choreographed dance. Every keystroke syncs through
              conflict-free CRDTs — zero data loss, zero merge walls, zero lag between intention and output.
            </p>
            <div className="mt-8 flex flex-col gap-5">
              {[
                { icon: Radio, title: "Live presence", desc: "Real-time cursors with comet-trail accents." },
                { icon: GitBranch, title: "Conflict-free", desc: "Yjs CRDTs merge concurrent edits safely." },
                { icon: Zap, title: "Instant sync", desc: "Sub-100ms propagation across every peer." },
              ].map((f) => (
                <div key={f.title} className="flex items-start gap-4">
                  <div className="mt-0.5 text-ion"><f.icon size={20} /></div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{f.title}</div>
                    <div className="text-sm text-muted-foreground">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative glass rounded-xl border border-hairline overflow-hidden glow-ion">
              <div className="flex items-center gap-2 px-5 h-11 border-b border-hairline">
                <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-ion/70" />
                <span className="ml-3 font-mono text-[11px] text-muted-foreground tracking-widest">ROOM — 9x4k2qb</span>
                <div className="ml-auto flex -space-x-2">
                  {["A", "K", "M"].map((s, i) => (
                    <span
                      key={s}
                      className="w-6 h-6 rounded-full border border-hairline grid place-items-center text-[10px] font-mono"
                      style={{ background: i === 0 ? "#00E5FF22" : i === 1 ? "#8E44AD22" : "#ffffff11", color: i === 0 ? "#00E5FF" : i === 1 ? "#8E44AD" : "#F7F7F8" }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="relative p-6 font-mono text-[13px] leading-7 min-h-[280px]">
                {CODE_LINES.map((l, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.12 }}
                    className="flex gap-4"
                  >
                    <span className="text-muted-foreground/50 select-none w-5 text-right">{i + 1}</span>
                    <span className={l.c}>{l.t}</span>
                  </motion.div>
                ))}
                {CURSORS.map((c) => (
                  <motion.div
                    key={c.name}
                    className="absolute flex items-center gap-1"
                    style={{ top: c.top, left: c.left }}
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <span className="w-px h-4" style={{ background: c.color }} />
                    <span className="text-[10px] px-1.5 py-0.5 rounded-sm" style={{ background: c.color, color: "#0A0A0C" }}>
                      {c.name}
                    </span>
                  </motion.div>
                ))}
                <span className="absolute bottom-6 left-10 w-2 h-5 bg-ion animate-blink" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}