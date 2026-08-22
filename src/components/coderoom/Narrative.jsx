import React from "react";
import { motion } from "framer-motion";
import { Plus, UserPlus, Code2, Rocket } from "lucide-react";

const STEPS = [
  { icon: Plus, title: "Create a space", desc: "Spin up a room in one click — a fresh, private workspace ready for code." },
  { icon: UserPlus, title: "Invite collaborators", desc: "Share the room code. Teammates land inside instantly, no setup." },
  { icon: Code2, title: "Build together", desc: "Write, edit, and watch each other's cursors move in real time." },
  { icon: Rocket, title: "Run & ship", desc: "Execute JavaScript or Python inline, then carry the room forward." },
];

export default function Narrative() {
  return (
    <section id="execution" className="relative py-32 lg:py-44 border-t border-hairline">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-[0.25em] text-ion/80">04 — THE JOURNEY</span>
          <h2 className="mt-5 text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
            From idea to execution.
          </h2>
        </div>

        <div className="mt-16 grid lg:grid-cols-4 gap-px border border-hairline bg-hairline">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative bg-background p-8 lg:p-10"
            >
              <div className="flex items-center gap-3 text-ion">
                <s.icon size={22} strokeWidth={1.6} />
                <span className="font-mono text-xs tracking-widest text-muted-foreground">
                  STEP {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-medium tracking-tight">{s.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              {i < STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-px bg-hairline" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}