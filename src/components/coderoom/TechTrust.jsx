import React from "react";

const STACK = [
  { name: "Liveblocks", role: "Real-time infrastructure" },
  { name: "Yjs", role: "CRDT synchronization" },
  { name: "CodeMirror 6", role: "Editor engine" },
  { name: "MongoDB Atlas", role: "Persistent storage" },
  { name: "Next.js", role: "App framework" },
  { name: "Node · Express", role: "Room backend" },
];

export default function TechTrust() {
  return (
    <section id="trust" className="relative py-28 lg:py-36 border-t border-hairline">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <span className="font-mono text-xs tracking-[0.25em] text-ion/80">05 — FOUNDATION</span>
            <h2 className="mt-5 text-3xl lg:text-4xl font-semibold tracking-[-0.03em] leading-[1.08]">
              Built on a foundation you can trust.
            </h2>
            <p className="mt-5 text-sm text-muted-foreground leading-relaxed">
              Battle-tested primitives, composed into one cohesive workspace.
            </p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 border-t border-l border-hairline">
            {STACK.map((s) => (
              <div key={s.name} className="p-6 border-r border-b border-hairline">
                <div className="font-mono text-sm text-foreground">{s.name}</div>
                <div className="mt-1 text-xs text-muted-foreground tracking-wide">{s.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}