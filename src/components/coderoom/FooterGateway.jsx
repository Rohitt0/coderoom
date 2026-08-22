import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";

export default function FooterGateway() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const join = (e) => {
    e.preventDefault();
    const c = code.trim();
    if (c) navigate(`/room/${c}`);
  };
  const create = () => navigate(`/room/${Math.random().toString(36).substring(2, 9)}`);

  return (
    <footer className="relative border-t border-hairline overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-32 lg:py-44">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-[0.25em] text-ion/80">06 — ENTER</span>
          <h2 className="mt-5 text-4xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.02]">
            Open a room. <span className="text-gradient-ion">Start building.</span>
          </h2>
        </div>

        <div className="mt-12 flex flex-col gap-4 max-w-md">
          <form onSubmit={join} className="flex items-center gap-2 glass border border-hairline rounded-xl p-1.5 focus-within:border-ion/60 transition-colors">
            <span className="pl-3 font-mono text-sm text-muted-foreground">{"</>"}</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter room code"
              autoComplete="off"
              className="flex-1 bg-transparent px-2 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
            <button
              type="submit"
              disabled={!code.trim()}
              className="h-10 w-10 shrink-0 rounded-lg bg-ion text-ion-foreground grid place-items-center disabled:opacity-30 hover:opacity-90 transition-opacity"
              aria-label="Join room"
            >
              <ArrowRight size={18} />
            </button>
          </form>
          <button
            onClick={create}
            className="flex items-center justify-center gap-2 h-12 rounded-xl border border-ion/50 text-foreground text-sm font-medium hover:bg-ion/10 transition-colors"
          >
            <Plus size={18} className="text-ion" />
            Create New Space
            <ArrowRight size={15} className="ml-1 text-ion" />
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0.4 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-24 select-none"
        >
          <div className="outline-text text-[18vw] leading-none font-extrabold tracking-[-0.05em] text-center">
            CODEROOM
          </div>
        </motion.div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-hairline font-mono text-[11px] text-muted-foreground tracking-wider">
          <span>v1.0.4-STABLE // REAL-TIME COLLABORATIVE IDE</span>
          <div className="flex items-center gap-6">
            <a href="https://github.com/Rohitt0/coderoom" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
            <a href="https://coderoom-pied.vercel.app" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">Live Demo</a>
            <span>© {new Date().getFullYear()} CODEROOM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}