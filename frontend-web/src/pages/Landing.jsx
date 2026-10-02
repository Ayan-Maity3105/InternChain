import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase, Sparkles, ShieldCheck, MessageSquare } from "lucide-react";
import NodesBackground from "../components/NodesBackground";

const features = [
  { icon: Briefcase, title: "Task Tracking", desc: "Assign, monitor, and manage intern tasks in real time with clear status visibility." },
  { icon: Sparkles, title: "AI Performance Reports", desc: "Auto-generated, structured performance analytics for every intern, powered by AI." },
  { icon: ShieldCheck, title: "Blockchain Certificates", desc: "Tamper-proof certificates issued and verifiable on-chain — no fake credentials." },
  { icon: MessageSquare, title: "Mentor Feedback", desc: "Structured feedback loop between mentors and interns, tracked throughout the internship." },
];

const steps = [
  { n: 1, title: "Company Registers", desc: "Sign up and set up your organization profile in minutes." },
  { n: 2, title: "Interns Onboarded", desc: "Add interns, assign tasks, and track their progress in real time." },
  { n: 3, title: "Certificates Issued & Verified", desc: "Issue tamper-proof certificates, verifiable on-chain, instantly." },
];

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">
      <NodesBackground />
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex items-center justify-between px-6 lg:px-16 py-5 sticky top-0 bg-bg0/80 backdrop-blur border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <img src="src\assets\logo.png" alt="InternChain" className="w-25 h-12 rounded-lg" />
            <span className="font-heading font-bold text-lg">InternChain</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-slate-200 transition">Features</a>
            <a href="#how-it-works" className="hover:text-slate-200 transition">How It Works</a>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/login")} className="text-sm font-medium border border-white/10 px-4 py-2 rounded-lg hover:bg-white/5 transition">Login</button>
            <button onClick={() => navigate("/register")}
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition">
              Register
            </button>
          </div>
        </nav>

        {/* Hero */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center px-6 py-24">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
            Internships, <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Verified</span> on Blockchain
          </h1>
          <p className="text-slate-400 text-lg mb-8">
            Manage your internship lifecycle end-to-end — onboarding, task tracking, AI-powered performance reports, and tamper-proof certificate verification.
          </p>
          <div className="flex justify-center gap-3">
            <button onClick={() => navigate("/register")}
              className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition">
              Get Started <ArrowRight size={16} />
            </button>
            <a href="#features" className="text-sm font-medium border border-white/10 px-6 py-3 rounded-xl hover:bg-white/5 transition">
              Learn More
            </a>
          </div>
        </motion.section>

        {/* Features */}
        <section id="features" className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-center mb-10">Everything you need, in one place</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, idx) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.08 }}
                className="glass-card p-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center mb-4">
                  <f.icon size={18} className="text-white" />
                </div>
                <div className="font-semibold mb-1">{f.title}</div>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="max-w-4xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <motion.div key={s.n} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }}>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center font-bold mx-auto mb-4">
                  {s.n}
                </div>
                <div className="font-semibold mb-1">{s.title}</div>
                <p className="text-sm text-slate-400">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] mt-8">
          <div className="max-w-6xl mx-auto px-6 py-10 flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="InternChain" className="w-7 h-7 rounded-lg" />
              <span className="font-heading font-bold">InternChain</span>
            </div>
            <div className="flex gap-6 text-sm text-slate-400">
              <a href="#features" className="hover:text-slate-200 transition">Features</a>
              <a href="#how-it-works" className="hover:text-slate-200 transition">How It Works</a>
              <a href="https://github.com/Ayan-Maity3105/InternChain" target="_blank" rel="noreferrer" className="hover:text-slate-200 transition">GitHub</a>
            </div>
          </div>
          <div className="text-center text-xs text-slate-500 pb-6">© 2026 InternChain. Built for academic demonstration.</div>
        </footer>
      </div>
    </div>
  );
}

export default Landing;