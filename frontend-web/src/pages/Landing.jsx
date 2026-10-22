import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Sparkles,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import NodesBackground from "../components/NodesBackground";
import Logo from "../components/Logo";
import HeroCards from "../components/landing/HeroCards";
import VerifyDemo from "../components/landing/VerifyDemo";
import HowItWorksStepper from "../components/landing/HowItWorksStepper";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const features = [
  {
    icon: Briefcase,
    title: "Task Tracking",
    desc: "Assign, monitor, and manage intern tasks in real time with clear status visibility.",
  },
  {
    icon: Sparkles,
    title: "AI Performance Reports",
    desc: "Auto-generated, structured performance analytics for every intern, powered by AI.",
  },
  {
    icon: ShieldCheck,
    title: "Blockchain Certificates",
    desc: "Tamper-proof certificates issued and verifiable on-chain — no fake credentials.",
  },
  {
    icon: MessageSquare,
    title: "Mentor Feedback",
    desc: "Structured feedback loop between mentors and interns, tracked throughout the internship.",
  },
];

const chips = [
  "On-chain certificates",
  "AI performance reports",
  "QR verification",
];

function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useContext(AuthContext);

  return (
    <div className="relative min-h-screen">
      <NodesBackground />
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 flex items-center justify-between px-6 lg:px-16 py-4 bg-bg0/90 backdrop-blur-md border-b border-white/[0.06]">
          <Logo size={36} textClass="text-lg" />
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-slate-200 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-200 transition">
              How It Works
            </a>
            <a href="#verify" className="hover:text-slate-200 transition">
              Verify
            </a>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
              >
                Go to dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="text-sm font-medium border border-white/10 px-4 py-2 rounded-lg hover:bg-white/5 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate("/register")}
                  className="text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </nav>

        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="pill inline-flex items-center gap-2 bg-cyan-500/10 text-cyan-400 border border-cyan-400/20">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Blockchain-verified internships
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mt-5 mb-5">
              Internships,{" "}
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Verified
              </span>{" "}
              on Blockchain
            </h1>
            <p className="text-slate-400 text-lg mb-8 max-w-xl">
              Manage your internship lifecycle end-to-end — onboarding, task
              tracking, AI-powered performance reports, and tamper-proof
              certificate verification.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() =>
                  navigate(isAuthenticated ? "/dashboard" : "/register")
                }
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
              >
                {isAuthenticated ? "Open dashboard" : "Get Started"}{" "}
                <ArrowRight size={16} />
              </button>
              <a
                href="#verify"
                className="text-sm font-medium border border-white/10 px-6 py-3 rounded-xl hover:bg-white/5 transition"
              >
                Verify a certificate
              </a>
            </div>
            <div className="flex flex-wrap gap-2 mt-8">
              {chips.map((c) => (
                <span key={c} className="pill bg-white/5 text-slate-300">
                  {c}
                </span>
              ))}
            </div>
          </motion.div>

          <HeroCards />
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-24 max-w-6xl mx-auto px-6 py-16"
        >
          <h2 className="text-2xl font-bold text-center mb-10">
            Everything you need, in one place
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, idx) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass-card p-5 hover:border-white/20 transition-colors"
              >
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
        <section
          id="how-it-works"
          className="scroll-mt-24 max-w-5xl mx-auto px-6 py-16"
        >
          <h2 className="text-2xl font-bold text-center mb-10">How It Works</h2>
          <HowItWorksStepper />
        </section>

        {/* Verify demo */}
        <section
          id="verify"
          className="scroll-mt-24 max-w-5xl mx-auto px-6 py-16"
        >
          <VerifyDemo />
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] mt-8">
          <div className="max-w-6xl mx-auto px-6 py-10 flex justify-between items-center flex-wrap gap-4">
            <Logo size={28} />
            <div className="flex gap-6 text-sm text-slate-400">
              <a href="#features" className="hover:text-slate-200 transition">
                Features
              </a>
              <a
                href="#how-it-works"
                className="hover:text-slate-200 transition"
              >
                How It Works
              </a>
              <a href="#verify" className="hover:text-slate-200 transition">
                Verify
              </a>
              <a
                href="https://github.com/Ayan-Maity3105/InternChain"
                target="_blank"
                rel="noreferrer"
                className="hover:text-slate-200 transition"
              >
                GitHub
              </a>
            </div>
          </div>
          <div className="text-center text-xs text-slate-500 pb-6">
            © 2026 InternChain. Built for academic demonstration.
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Landing;
