import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

function RegisterMock() {
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold">Create your account</div>
      {[["Company name", "Acme Corp"], ["Industry", "IT"], ["Company size", "Startup"]].map(([label, value]) => (
        <div key={label}>
          <div className="text-[10px] text-slate-500 mb-1">{label}</div>
          <div className="bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm">{value}</div>
        </div>
      ))}
      <div className="text-center text-sm font-semibold py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500">
        Register
      </div>
    </div>
  );
}

function InternsMock() {
  const rows = [["A", "Aarav", 100, "Completed"], ["N", "Nia", 64, "In progress"], ["D", "Diego", 30, "In progress"]];
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold">Active interns</div>
      {rows.map(([initial, name, pct, label], i) => (
        <div key={name} className="flex items-center gap-3 bg-bg2 border border-white/[0.06] rounded-lg p-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold">
            {initial}
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium">{name}</span>
              <span className="text-slate-400">{label}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.12 }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// decorative pattern, not a scannable QR
const QR = ["1110111", "1010101", "1110111", "0101010", "1110111", "1010001", "1110111"];

function CertMock() {
  return (
    <div className="flex flex-col items-center text-center gap-3">
      <span className="pill bg-emerald-500/10 text-emerald-400 inline-flex items-center gap-1">
        <ShieldCheck size={12} /> Verified on blockchain
      </span>
      <div className="grid grid-cols-7 gap-[2px] w-24 h-24 bg-white p-1.5 rounded-lg">
        {QR.join("").split("").map((c, i) => (
          <div key={i} className={c === "1" ? "bg-black" : "bg-white"} />
        ))}
      </div>
      <div className="text-sm font-semibold">Certificate of Completion</div>
      <div className="text-[11px] text-slate-400">Hash 7c1e…a94f · scan to verify</div>
    </div>
  );
}

const steps = [
  { title: "Company registers", desc: "Sign up and set up your organization profile in minutes.", Mock: RegisterMock },
  { title: "Interns onboarded", desc: "Add interns, enroll them in an active internship, assign tasks and track progress.", Mock: InternsMock },
  { title: "Certificates issued & verified", desc: "Issue tamper-proof certificates, verifiable on-chain by anyone, instantly.", Mock: CertMock },
];

export default function HowItWorksStepper() {
  const [active, setActive] = useState(0);
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    if (interacted) return;
    const t = setInterval(() => setActive((a) => (a + 1) % steps.length), 5000);
    return () => clearInterval(t);
  }, [interacted]);

  const { Mock } = steps[active];

  return (
    <div className="grid md:grid-cols-2 gap-8 items-center">
      <div className="flex flex-col gap-3">
        {steps.map((s, idx) => {
          const isActive = idx === active;
          return (
            <button
              key={s.title}
              onClick={() => { setActive(idx); setInteracted(true); }}
              className={`text-left flex gap-4 p-4 rounded-2xl border transition ${
                isActive ? "bg-white/[0.04] border-cyan-400/30" : "border-transparent hover:bg-white/[0.02]"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${
                  isActive ? "bg-gradient-to-br from-violet-500 to-cyan-500" : "border border-white/10 text-slate-400"
                }`}
              >
                {idx + 1}
              </div>
              <div>
                <div className={`font-semibold ${isActive ? "" : "text-slate-400"}`}>{s.title}</div>
                <p className="text-sm text-slate-400 mt-0.5">{s.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="glass-card bg-bg1 p-6 min-h-[300px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-xs"
          >
            <Mock />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}