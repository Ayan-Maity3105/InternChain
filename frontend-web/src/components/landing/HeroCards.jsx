import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import AnimatedNumber from "../AnimatedNumber";

const RING_R = 34;
const RING_C = 2 * Math.PI * RING_R;

function ParallaxCard({ sx, sy, depth, className, delay = 0, float = 8, duration = 5, children }) {
  const x = useTransform(sx, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(sy, [-0.5, 0.5], [-depth, depth]);

  return (
    <motion.div style={{ x, y }} className={`absolute ${className}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, -float, 0] }}
        transition={{
          opacity: { delay, duration: 0.6 },
          y: { delay, duration, repeat: Infinity, ease: "easeInOut" },
        }}
        className="glass-card p-4 shadow-2xl"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function HeroCards() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  useEffect(() => {
    const onMove = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  return (
    <div className="relative hidden lg:block h-[440px]">
      <div className="pointer-events-none absolute inset-0 m-auto w-72 h-72 rounded-full bg-violet-500/20 blur-3xl" />

      {/* Readiness score */}
      <ParallaxCard sx={sx} sy={sy} depth={26} delay={0.2} className="top-0 left-4 w-60">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
              <defs>
                <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <circle cx="40" cy="40" r={RING_R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
              <motion.circle
                cx="40" cy="40" r={RING_R} fill="none" stroke="url(#heroRing)" strokeWidth="7" strokeLinecap="round"
                strokeDasharray={RING_C}
                initial={{ strokeDashoffset: RING_C }}
                animate={{ strokeDashoffset: RING_C * (1 - 0.84) }}
                transition={{ duration: 1.4, delay: 0.6, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-lg font-bold">
              <AnimatedNumber value={84} />
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Readiness score</div>
            <span className="pill bg-emerald-500/10 text-emerald-400 mt-1 inline-block">Excellent</span>
          </div>
        </div>
      </ParallaxCard>

      {/* Task progress */}
      <ParallaxCard sx={sx} sy={sy} depth={-18} delay={0.4} float={10} duration={6} className="top-32 right-0 w-72">
        <div className="flex justify-between items-center mb-3">
          <div className="text-xs text-slate-400">Task progress</div>
          <span className="pill bg-cyan-500/10 text-cyan-400">6/7 done</span>
        </div>
        {[["Login endpoint", 100], ["Register endpoint", 100], ["Logout endpoint", 55]].map(([name, pct], i) => (
          <div key={name} className="mb-2.5 last:mb-0">
            <div className="flex justify-between text-xs mb-1">
              <span>{name}</span>
              <span className="text-slate-400">{pct}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.1, delay: 0.8 + i * 0.15, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </ParallaxCard>

      {/* Certificate */}
      <ParallaxCard sx={sx} sy={sy} depth={38} delay={0.6} float={6} duration={7} className="bottom-0 left-12 w-80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold">Certificate verified</div>
            <div className="text-[11px] text-slate-400 truncate">Tx 0x9f3a…c71e · on-chain</div>
          </div>
        </div>
      </ParallaxCard>

      <div className="absolute -bottom-6 right-0 text-[10px] text-slate-500">Illustrative preview</div>
    </div>
  );
}