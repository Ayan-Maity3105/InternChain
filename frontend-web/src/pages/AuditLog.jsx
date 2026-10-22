import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Search, Smartphone, Monitor, Download, RefreshCw,
  ShieldCheck, ShieldX, AlertTriangle,
} from "lucide-react";
import AnimatedNumber from "../components/AnimatedNumber";
import { getAuditLogs, getAllCertificates } from "../api/certificateApi";

const PAGE_SIZE = 20;
const LIVE_MS = 15000;
const DAYS = 14;

const RESULT_META = {
  SUCCESS: { label: "Verified", pill: "bg-emerald-500/10 text-emerald-400", icon: ShieldCheck },
  FAILED: { label: "Not on chain", pill: "bg-red-500/10 text-red-400", icon: ShieldX },
  MISMATCH: { label: "Record mismatch", pill: "bg-amber-500/10 text-amber-400", icon: AlertTriangle },
};

// LocalDateTime arrives as ISO text, sometimes with 6 fractional digits
const parseTs = (iso) => (iso ? new Date(String(iso).replace(/(\.\d{3})\d+/, "$1")) : null);
const dayKey = (d) => d.toLocaleDateString("en-CA");

function timeAgo(d) {
  if (!d || Number.isNaN(d.getTime())) return "—";
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

const fmtIp = (ip) => {
  if (!ip) return "—";
  return ["0:0:0:0:0:0:0:1", "::1", "127.0.0.1"].includes(ip) ? "localhost" : ip;
};

// quote every cell and neutralise spreadsheet formulas
const csvCell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

function Kpi({ label, index, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass-card p-4 min-w-0"
    >
      <div className="text-2xl font-bold truncate">{children}</div>
      <div className="text-xs text-slate-400 mt-0.5">{label}</div>
    </motion.div>
  );
}

function AuditLog() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [live, setLive] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [freshIds, setFreshIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("ALL");
  const [deviceFilter, setDeviceFilter] = useState("ALL");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [, setTick] = useState(0);
  const seenRef = useRef(null);

  const load = useCallback(async (isInitial = false) => {
    if (!isInitial) setRefreshing(true);
    try {
      const [logsRes, certsRes] = await Promise.all([
        getAuditLogs(),
        getAllCertificates().catch(() => ({ data: [] })),
      ]);
      const certMap = {};
      certsRes.data.forEach((c) => { certMap[c.id] = c; });

      const enriched = logsRes.data
        .map((l) => {
          const cert = l.certificateId != null ? certMap[l.certificateId] : null;
          return {
            ...l,
            date: parseTs(l.scannedAt),
            internName:
              cert?.internName ||
              (l.certificateId != null ? `Certificate #${l.certificateId}` : "Unknown certificate"),
            internshipTitle: cert?.internshipTitle || "",
          };
        })
        .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0) || b.id - a.id);

      if (seenRef.current) {
        const fresh = new Set(enriched.filter((r) => !seenRef.current.has(r.id)).map((r) => r.id));
        if (fresh.size) {
          setFreshIds(fresh);
          setTimeout(() => setFreshIds(new Set()), 5000);
        }
      }
      seenRef.current = new Set(enriched.map((r) => r.id));
      setRows(enriched);
      setUpdatedAt(new Date());
      setError("");
    } catch {
      setError("Failed to load the audit log.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(true); }, [load]);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => { if (!document.hidden) load(); }, LIVE_MS);
    return () => clearInterval(t);
  }, [live, load]);

  // keep "x ago" labels fresh
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { setVisible(PAGE_SIZE); }, [search, resultFilter, deviceFilter]);

  const stats = useMemo(() => {
    const total = rows.length;
    const mobile = rows.filter((r) => r.deviceType === "Mobile").length;

    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (DAYS - 1 - i));
      return { key: dayKey(d), date: d, count: 0 };
    });
    const dayMap = {};
    days.forEach((d) => { dayMap[d.key] = d; });
    rows.forEach((r) => {
      if (!r.date) return;
      const d = dayMap[dayKey(r.date)];
      if (d) d.count += 1;
    });

    const perCert = {};
    rows.forEach((r) => {
      if (r.certificateId == null) return;
      if (!perCert[r.certificateId]) {
        perCert[r.certificateId] = { id: r.certificateId, name: r.internName, internship: r.internshipTitle, count: 0 };
      }
      perCert[r.certificateId].count += 1;
    });
    const top = Object.values(perCert).sort((a, b) => b.count - a.count).slice(0, 5);

    return {
      total,
      mobile,
      desktop: total - mobile,
      mobilePct: total ? Math.round((mobile / total) * 100) : 0,
      certCount: Object.keys(perCert).length,
      days,
      maxDay: Math.max(1, ...days.map((d) => d.count)),
      top,
      last: rows[0]?.date || null,
    };
  }, [rows]);

  const resultCounts = useMemo(
    () => rows.reduce((acc, r) => { acc[r.result] = (acc[r.result] || 0) + 1; return acc; }, {}),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (resultFilter !== "ALL" && r.result !== resultFilter) return false;
      if (deviceFilter !== "ALL" && r.deviceType !== deviceFilter) return false;
      if (!q) return true;
      return [r.internName, r.internshipTitle, r.scannerIp, r.result, r.deviceType].some(
        (f) => f && String(f).toLowerCase().includes(q)
      );
    });
  }, [rows, search, resultFilter, deviceFilter]);

  const exportCsv = () => {
    const header = ["Log ID", "Certificate ID", "Intern", "Internship", "Scanned at", "Scanner IP", "Device", "Result"];
    const lines = filtered.map((r) =>
      [r.id, r.certificateId, r.internName, r.internshipTitle, r.scannedAt, r.scannerIp, r.deviceType, r.result]
        .map(csvCell)
        .join(",")
    );
    const csv = [header.map(csvCell).join(","), ...lines].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-${dayKey(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectClass =
    "w-full sm:w-auto bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start gap-3 flex-wrap mb-5"
      >
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold">Audit log</h1>
          <p className="text-sm text-slate-400 mt-1">
            Every verification of your certificates, from QR scans and the Verify tools.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 hidden sm:inline">Updated {timeAgo(updatedAt)}</span>
          <button
            onClick={() => setLive((l) => !l)}
            className={`inline-flex items-center gap-2 text-xs font-medium border px-3 py-2 rounded-lg transition ${
              live
                ? "border-emerald-400/40 text-emerald-400 bg-emerald-500/5"
                : "border-white/10 text-slate-400 hover:bg-white/5"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${live ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
            {live ? "Live" : "Paused"}
          </button>
          <button
            onClick={() => load()}
            aria-label="Refresh"
            className="p-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          </button>
          <button
            onClick={exportCsv}
            disabled={!filtered.length}
            className="inline-flex items-center gap-2 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-2 rounded-lg hover:bg-cyan-500/10 transition disabled:opacity-40"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </motion.div>

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!error && rows.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <div className="text-sm font-semibold mb-1">No scans yet</div>
          <p className="text-sm text-slate-400">
            When someone scans a certificate QR code or verifies a hash, it shows up here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <Kpi label="Total scans" index={0}><AnimatedNumber value={stats.total} /></Kpi>
            <Kpi label="Certificates scanned" index={1}><AnimatedNumber value={stats.certCount} /></Kpi>
            <Kpi label="Mobile share" index={2}><AnimatedNumber value={stats.mobilePct} />%</Kpi>
            <Kpi label="Last scan" index={3}>{timeAgo(stats.last)}</Kpi>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="glass-card p-5 lg:col-span-2 min-w-0"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold">Scan activity</h2>
                <span className="text-xs text-slate-500">Last {DAYS} days</span>
              </div>
              <div className="h-36 flex items-end gap-1.5">
                {stats.days.map((d, i) => (
                  <div
                    key={d.key}
                    className="flex-1 min-w-0 h-full flex flex-col justify-end"
                    title={`${d.date.toLocaleDateString()}: ${d.count} scan${d.count !== 1 ? "s" : ""}`}
                  >
                    <motion.div
                      initial={{ height: "0%" }}
                      animate={{ height: `${(d.count / stats.maxDay) * 100}%` }}
                      transition={{ duration: 0.7, delay: 0.1 + i * 0.03, ease: "easeOut" }}
                      className="w-full rounded-t-md bg-gradient-to-t from-violet-500 to-cyan-400"
                      style={{ minHeight: d.count ? 4 : 2, opacity: d.count ? 1 : 0.25 }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5 mt-1.5">
                {stats.days.map((d) => (
                  <div key={d.key} className="flex-1 min-w-0 text-center text-[10px] text-slate-500">
                    {d.date.getDate()}
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-5 min-w-0"
            >
              <h2 className="text-base font-semibold mb-3">Most scanned</h2>
              {stats.top.length === 0 ? (
                <p className="text-sm text-slate-400">Nothing yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {stats.top.map((t, i) => (
                    <div key={t.id}>
                      <div className="flex justify-between gap-2 text-sm mb-1">
                        <span className="truncate">{t.name}</span>
                        <span className="text-slate-400 shrink-0">{t.count}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${(t.count / stats.top[0].count) * 100}%` }}
                          transition={{ duration: 0.7, delay: 0.3 + i * 0.08 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-white/[0.06]">
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span className="inline-flex items-center gap-1"><Smartphone size={12} /> Mobile {stats.mobile}</span>
                  <span className="inline-flex items-center gap-1"><Monitor size={12} /> Desktop {stats.desktop}</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden bg-cyan-500/60 flex">
                  <motion.div
                    className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.mobilePct}%` }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-3">
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                placeholder="Search intern, internship or IP"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
              />
            </div>
            <select value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)} className={selectClass}>
              <option value="ALL">All devices</option>
              <option value="Mobile">Mobile</option>
              <option value="Desktop">Desktop</option>
            </select>
          </div>

          <div className="flex gap-2 flex-wrap mb-4">
            {["ALL", ...Object.keys(resultCounts)].map((key) => {
              const active = resultFilter === key;
              const label = key === "ALL" ? `All (${rows.length})` : `${RESULT_META[key]?.label || key} (${resultCounts[key]})`;
              return (
                <button
                  key={key}
                  onClick={() => setResultFilter(key)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition ${
                    active ? "bg-cyan-500 text-white" : "border border-white/10 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && <p className="text-slate-400 text-sm">No scans match your filters.</p>}

          <div className="flex flex-col gap-2">
            {filtered.slice(0, visible).map((r, idx) => {
              const meta = RESULT_META[r.result] || { label: r.result, pill: "bg-slate-500/10 text-slate-400", icon: ShieldCheck };
              const ResultIcon = meta.icon;
              const DeviceIcon = r.deviceType === "Mobile" ? Smartphone : Monitor;
              const fresh = freshIds.has(r.id);
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx, 10) * 0.03 }}
                  className={`glass-card p-3 sm:p-4 flex items-center gap-3 flex-wrap transition-colors duration-700 ${
                    fresh ? "border-cyan-400/50 bg-cyan-500/5" : ""
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.pill}`}>
                    <ResultIcon size={16} />
                  </div>
                  <div className="min-w-0 flex-1 basis-44">
                    <div className="text-sm font-semibold truncate">{r.internName}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {r.internshipTitle || (r.certificateId == null ? "Hash not linked to a certificate" : "—")}
                    </div>
                  </div>
                  <span className={`pill ${meta.pill}`}>{meta.label}</span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-[84px]">
                    <DeviceIcon size={13} /> {r.deviceType}
                  </div>
                  <div className="text-xs font-mono text-slate-500 min-w-[84px] truncate" title={r.scannerIp}>
                    {fmtIp(r.scannerIp)}
                  </div>
                  <div className="text-xs text-slate-500 sm:text-right min-w-[76px]" title={r.date?.toLocaleString()}>
                    {timeAgo(r.date)}
                  </div>
                </motion.div>
              );
            })}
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

          <p className="text-xs text-slate-500 mt-6">
            Scans made with the Verify buttons in this dashboard are logged here too.
          </p>
        </>
      )}
    </div>
  );
}

export default AuditLog;