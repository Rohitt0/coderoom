import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Plus,
  Radio,
  Users,
  LockKeyhole,
} from "lucide-react";

const STATS = [
  { value: "Real-time", label: "Live cursors · instant sync" },
  { value: "Conflict-free", label: "CRDT-merged · zero data loss" },
];

export default function RoomGateway({ heroImage }) {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const join = (e) => {
    e.preventDefault();
    const c = code.trim();

    if (c) {
      navigate(`/room/${c}`);
    }
  };

  const create = () => {
    navigate(`/room/${Math.random().toString(36).substring(2, 9)}`);
  };

  return (
    <section
      id="lobby"
      className="relative min-h-screen bg-black flex items-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 z-0 bg-black">
        {heroImage && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("${heroImage}")`,
            }}
          />
        )}

        {/* Dark overlay */}
        <div className="absolute inset-0 z-10 bg-black/50" />

        {/* Black fade at bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-20 h-40 bg-gradient-to-t from-black via-black/80 to-transparent" />

        {/* Top border */}
        <div className="absolute inset-x-0 top-16 z-30 h-px bg-ion/40" />
      </div>

      {/* Main content */}
      <div className="relative z-40 w-full mx-auto max-w-[1400px] px-6 lg:px-10 pt-24 pb-20 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left: headline + gateway */}
        <div className="lg:col-span-7">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-mono text-[11px] tracking-[0.3em] text-muted-foreground"
          >
            REAL-TIME COLLABORATIVE IDE
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="mt-5 font-semibold tracking-[-0.045em] leading-[0.98] text-[clamp(2.8rem,6.5vw,5rem)] text-left"
          >
            Build code
            <br />
            <span className="text-cool">together</span>, at the
            <br />
            speed of thought.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground text-left"
          >
            A real-time coding environment with live editing, conflict-free
            sync, and instant JavaScript &amp; Python execution — no setup.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            onSubmit={join}
            className="mt-9 w-full max-w-md"
          >
            <div className="flex items-center gap-2 glass border border-hairline rounded-xl p-1.5 focus-within:border-ion/70 transition-colors">
              <span className="pl-3 font-mono text-sm text-muted-foreground">
                {"</>"}
              </span>

              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter room code"
                autoComplete="off"
                className="flex-1 bg-transparent px-2 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none"
              />

              <button
                type="submit"
                disabled={!code.trim()}
                className="h-10 w-10 shrink-0 rounded-lg bg-ion text-ion-foreground grid place-items-center disabled:opacity-30 hover:opacity-90 transition-opacity"
                aria-label="Join room"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28 }}
            className="mt-4 flex w-full max-w-md items-center gap-3"
          >
            <button
              onClick={create}
              className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Plus size={18} />
              Create New Space
            </button>

            <button
              onClick={() => navigate("/room/demo-room")}
              className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl border border-hairline bg-secondary text-foreground text-sm font-medium hover:border-ion/60 hover:text-ion transition-colors"
            >
              Try Demo
              <ArrowRight size={15} />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-8 flex items-center gap-6 text-muted-foreground"
          >
            {[
              { icon: Radio, label: "Real-time" },
              { icon: Users, label: "Collaborative" },
              { icon: LockKeyhole, label: "Private" },
            ].map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-2 text-xs"
              >
                <f.icon size={14} className="text-ion" />
                {f.label}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: glass stat widgets */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="lg:col-span-5 flex flex-col gap-4 max-w-sm ml-auto"
        >
          {STATS.map((s) => (
            <div
              key={s.value}
              className="glass border border-hairline rounded-2xl p-6"
            >
              <div className="text-2xl font-semibold tracking-tight text-foreground">
                {s.value}
              </div>

              <div className="mt-1.5 text-sm text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}

          <div className="glass border border-hairline rounded-2xl p-6 flex items-center justify-between">
            <div>
              <div className="font-mono text-xs tracking-widest text-muted-foreground">
                ROOM
              </div>

              <div className="mt-1 text-lg font-mono text-foreground">
                9x4k2qb
              </div>
            </div>

            <div className="flex -space-x-2">
              {["A", "K", "M"].map((s, i) => (
                <span
                  key={s}
                  className="w-8 h-8 rounded-full border border-hairline grid place-items-center text-[11px] font-mono"
                  style={{
                    background:
                      i === 0
                        ? "#007BFF22"
                        : i === 1
                          ? "#88aae033"
                          : "#ffffff11",
                    color:
                      i === 0
                        ? "#007BFF"
                        : i === 1
                          ? "#88aae0"
                          : "#FFFFFF",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}