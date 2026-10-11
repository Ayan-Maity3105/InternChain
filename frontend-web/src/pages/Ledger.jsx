import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, Copy, Check, ShieldCheck, ShieldX, AlertTriangle } from "lucide-react";
import { getAllCertificates } from "../api/certificateApi";
import { verifyCertificate } from "../api/verifyApi";

const PAGE_SIZE = 12;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const shortHash = (h) => (h && h.length > 16 ? `${h.slice(0, 8)}…${h.slice(-6)}` : h);

function timeAgo(iso) {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (Number.isNaN(s)) return "—";
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

function HashRow({ label, value, copyKey, copiedKey, onCopy }) {
  if (!value) return null;
  const copied = copiedKey === copyKey;
  return (
    <button
      onClick={() => onCopy(value, copyKey)}
      className="flex items-center justify-between gap-2 bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-left hover:border-white/20 transition group"
    >
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
        <div className="text-xs font-mono truncate">{shortHash(value)}</div>
      </div>
      {copied ? (
        <Check size={14} className="text-emerald-400 shrink-0" />
      ) : (
        <Copy size={14} className="text-slate-500 group-hover:text-slate-300 shrink-0" />
      )}
    </button>
  );
}

function Ledger() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [verifyState, setVerifyState] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    getAllCertificates()
      .then((res) => setCerts(res.data))
      .catch(() => setError("Failed to load certificates."))
      .finally(() => setLoading(false));
  }, []);

  const sorted = useMemo(
    () => [...certs].sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt) || b.id - a.id),
    [certs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.internName?.toLowerCase().includes(q) ||
        c.internshipTitle?.toLowerCase().includes(q) ||
        c.domain?.toLowerCase().includes(q) ||
        c.transactionHash?.toLowerCase().includes(q) ||
        c.sha256Hash?.toLowerCase().includes(q)
    );
  }, [sorted, search]);

  const internshipsCovered = new Set(certs.map((c) => c.internshipTitle).filter(Boolean)).size;

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const handleVerify = async (c) => {
    const hash = c.sha256Hash || c.transactionHash;
    setVerifyState((s) => ({ ...s, [c.id]: "checking" }));
    try {
      const [res] = await Promise.all([verifyCertificate(hash), wait(900)]);
      const ok = !(res.data && res.data.valid === false);
      setVerifyState((s) => ({ ...s, [c.id]: ok ? "verified" : "invalid" }));
    } catch (err) {
      await wait(900);
      const code = err.response?.status;
      setVerifyState((s) => ({ ...s, [c.id]: code === 400 || code === 404 ? "invalid" : "error" }));
    }
  };

  const stateBadge = (state) => {
    if (state === "verified")
      return (
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="pill bg-emerald-500/10 text-emerald-400 inline-flex items-center gap-1"
        >
          <ShieldCheck size={12} /> Verified on blockchain
        </motion.span>
      );
    if (state === "invalid")
      return (
        <span className="pill bg-red-500/10 text-red-400 inline-flex items-center gap-1">
          <ShieldX size={12} /> Not found on chain
        </span>
      );
    if (state === "error")
      return (
        <span className="pill bg-amber-500/10 text-amber-400 inline-flex items-center gap-1">
          <AlertTriangle size={12} /> Service unavailable
        </span>
      );
    return null;
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start flex-wrap gap-3 mb-5"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Ledger</h1>
          <p className="text-sm text-slate-400 mt-1">
            Every issued certificate, newest first, with its SHA-256 hash.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search intern, internship or hash"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          ["Certificates", certs.length],
          ["Internships covered", internshipsCovered],
          ["Latest issued", certs.length ? timeAgo(sorted[0]?.issuedAt) : "—"],
        ].map(([label, value]) => (
          <div key={label} className="glass-card p-3 sm:p-4">
            <div className="text-lg sm:text-xl font-bold">{value}</div>
            <div className="text-[11px] sm:text-xs text-slate-400">{label}</div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!loading && !error && certs.length === 0 && (
        <p className="text-slate-400 text-sm">No certificates issued yet.</p>
      )}
      {!loading && certs.length > 0 && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">No certificates match "{search}".</p>
      )}

      <div className="relative pl-8">
        <div className="absolute left-[17px] top-0 bottom-0 w-px bg-gradient-to-b from-cyan-400/40 via-violet-400/20 to-transparent" />

        <div className="flex flex-col gap-4">
          {filtered.slice(0, visible).map((c, idx) => {
            const state = verifyState[c.id];
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (idx % PAGE_SIZE) * 0.04 }}
                className="relative"
              >
                <span className="absolute -left-5 top-6 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22D3EE]" />
                <div
                  className={`glass-card p-4 transition-all ${
                    state === "verified" ? "border-emerald-400/40 shadow-[0_0_30px_rgba(52,211,153,0.15)]" : ""
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 flex-wrap mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="pill bg-violet-500/10 text-violet-400">Cert #{c.id}</span>
                      <span className="text-xs text-slate-500">{timeAgo(c.issuedAt)}</span>
                    </div>
                    {stateBadge(state)}
                  </div>

                  <div className="text-sm font-semibold">{c.internName}</div>
                  <div className="text-xs text-slate-400 mb-3">
                    {c.internshipTitle}
                    {c.domain ? ` · ${c.domain}` : ""}
                  </div>

                  <div className="grid sm:grid-cols-1 gap-2 mb-3">
                    <HashRow label="SHA-256" value={c.sha256Hash} copyKey={`sha-${c.id}`} copiedKey={copiedKey} onCopy={handleCopy} />
                  </div>

                  <button
                    onClick={() => handleVerify(c)}
                    disabled={state === "checking" || !(c.sha256Hash || c.transactionHash)}
                    className="inline-flex items-center gap-2 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition disabled:opacity-50"
                  >
                    {state === "checking" ? (
                      <>
                        <span className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                        Checking chain…
                      </>
                    ) : state === "verified" ? (
                      "Verify again"
                    ) : (
                      "Verify on chain"
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {filtered.length > visible && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="text-sm font-medium border border-white/10 px-5 py-2 rounded-lg hover:bg-white/5 transition"
          >
            Load more ({filtered.length - visible} remaining)
          </button>
        </div>
      )}
    </div>
  );
}

export default Ledger;