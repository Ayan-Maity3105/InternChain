import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ShieldX, AlertTriangle, ScanLine } from "lucide-react";
import { verifyCertificate, parseVerification } from "../../api/verifyApi";

const MIN_SCAN_MS = 1600;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DEMO_RESULT = {
  internName: "Sample Intern",
  internshipTitle: "Backend Developer Intern",
  domain: "Backend",
  companyName: "Sample Company",
  isDemo: true,
};

function extractHash(input) {
  const trimmed = input.trim();
  const match = trimmed.match(/[?&]hash=([^&\s]+)/i);
  return match ? decodeURIComponent(match[1]) : trimmed;
}

export default function VerifyDemo() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("idle"); // idle | scanning | verified | invalid | error
  const [result, setResult] = useState(null);
  const [invalidMessage, setInvalidMessage] = useState("");

    const handleVerify = async (e) => {
    e.preventDefault();
    const hash = extractHash(input);
    if (!hash) return;
    setStatus("scanning");
    setResult(null);
    setInvalidMessage("");
    try {
      const [res] = await Promise.all([verifyCertificate(hash), wait(MIN_SCAN_MS)]);
      const { verified, message, certificate } = parseVerification(res.data);
      if (!verified) {
        setInvalidMessage(message);
        setStatus("invalid");
        return;
      }
      setResult(certificate);
      setStatus("verified");
    } catch (err) {
      await wait(MIN_SCAN_MS);
      const code = err.response?.status;
      setStatus(code === 400 || code === 404 ? "invalid" : "error");
    }
  };

  const handleDemo = async () => {
    setStatus("scanning");
    setResult(null);
    await wait(MIN_SCAN_MS);
    setResult(DEMO_RESULT);
    setStatus("verified");
  };

  const rows = result
    ? [
        ["Intern", result.internName],
        ["Internship", result.internshipTitle],
        ["Domain", result.domain],
        ["Company", result.companyName],
        ["Issued", result.issuedAt?.split?.("T")[0]],
      ].filter(([, v]) => v)
    : [];

  const icon = {
    verified: <ShieldCheck size={44} className="text-emerald-400" />,
    invalid: <ShieldX size={44} className="text-red-400" />,
    error: <AlertTriangle size={44} className="text-amber-400" />,
  }[status] || <ScanLine size={40} className="text-slate-500" />;

  return (
    <div className="grid lg:grid-cols-2 gap-10 items-center">
      <div>
        <h2 className="text-2xl font-bold mb-3">Verify any certificate in seconds</h2>
        <p className="text-slate-400 mb-4">
          Every certificate carries a QR code and a unique hash. Paste the hash (or the full QR link) and it is
          checked against the blockchain. No login needed.
        </p>
        <p className="text-xs text-slate-500">Don't have one handy? Try a sample to see how the result looks.</p>
      </div>

      <div className="glass-card bg-bg1 p-6">
        <div className="relative w-28 h-28 mx-auto mb-4 rounded-2xl border border-white/10 bg-bg2 overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.2 }}
            >
              {icon}
            </motion.div>
          </AnimatePresence>
          {status === "scanning" && (
            <motion.div
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22D3EE]"
              initial={{ top: "8%" }}
              animate={{ top: ["8%", "92%", "8%"] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </div>

        <form onSubmit={handleVerify} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste the certificate's SHA-256 hash"
            className="flex-1 min-w-0 bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-400/50"
          />
          <button
            type="submit"
            disabled={status === "scanning" || !input.trim()}
            className="text-sm font-semibold px-4 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50"
          >
            Verify
          </button>
        </form>
        <button
          type="button"
          onClick={handleDemo}
          disabled={status === "scanning"}
          className="text-xs text-cyan-400 hover:underline mt-2 disabled:opacity-50"
        >
          Try a sample
        </button>

        <AnimatePresence>
          {status === "verified" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="pill bg-emerald-500/10 text-emerald-400">Verified on blockchain</span>
                {result?.isDemo && <span className="text-[10px] text-slate-500">Sample result</span>}
              </div>
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm py-1.5 border-b border-white/[0.06] last:border-0">
                  <span className="text-slate-400">{label}</span>
                  <span className="font-medium text-right">{value}</span>
                </div>
              ))}
            </motion.div>
          )}
          {status === "invalid" && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400">
             {invalidMessage || "No matching certificate found for that hash. It may be invalid or tampered with."}
            </motion.p>
          )}
          {status === "error" && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-amber-400">
              Verification service is unavailable right now. Please try again shortly.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}