import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X } from "lucide-react";
import { getAllReports, getReportPdf } from "../api/reportApi";
import { getInterns, getInternEnrollments } from "../api/internApi";
import { getInternships } from "../api/internshipApi";

const categoryPill = {
  EXCELLENT: "bg-emerald-500/10 text-emerald-400",
  GOOD: "bg-cyan-500/10 text-cyan-400",
  AVERAGE: "bg-amber-500/10 text-amber-400",
  NEEDS_IMPROVEMENT: "bg-red-500/10 text-red-400",
};

function Reports() {
  const [reports, setReports] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const [reportsRes, internsRes, internshipsRes] = await Promise.all([getAllReports(), getInterns(), getInternships()]);
      setInternships(internshipsRes.data);

      const enrollmentResults = await Promise.all(
        internsRes.data.map((i) => getInternEnrollments(i.id).catch(() => ({ data: [] })))
      );
      const enrollmentMap = {};
      internsRes.data.forEach((intern, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          const internship = internshipsRes.data.find((ins) => ins.id === en.internshipId);
          enrollmentMap[en.id] = { internName: intern.name, internshipTitle: internship?.title || "—", internshipId: internship?.id };
        });
      });

      setReports(reportsRes.data.map((r) => ({
        ...r,
        internName: enrollmentMap[r.enrollmentId]?.internName || `Enrollment #${r.enrollmentId}`,
        internshipTitle: enrollmentMap[r.enrollmentId]?.internshipTitle || "—",
        internshipId: enrollmentMap[r.enrollmentId]?.internshipId,
      })));
    } catch (err) {
      setError("Failed to load reports.");
    } finally { setLoading(false); }
  };

  const handleDownload = async (enrollmentId, e) => {
    e?.stopPropagation();
    try {
      const response = await getReportPdf(enrollmentId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `performance-report-${enrollmentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to download PDF.");
    }
  };

  const filtered = useMemo(() => {
    let list = reports.filter((r) => {
      if (internshipFilter !== "ALL" && String(r.internshipId) !== internshipFilter) return false;
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      return true;
    });
    return [...list].sort((a, b) => sortOrder === "desc" ? b.readinessScore - a.readinessScore : a.readinessScore - b.readinessScore);
  }, [reports, internshipFilter, categoryFilter, sortOrder]);

  const selectClass = "bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-slate-400 mt-1">Readiness scores generated from real task performance.</p>
      </motion.div>

      <div className="flex flex-wrap gap-2 mb-5">
        <select value={internshipFilter} onChange={(e) => setInternshipFilter(e.target.value)} className={selectClass}>
          <option value="ALL">All internships</option>
          {internships.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={selectClass}>
          <option value="ALL">All categories</option>
          <option value="EXCELLENT">Excellent</option>
          <option value="GOOD">Good</option>
          <option value="AVERAGE">Average</option>
          <option value="NEEDS_IMPROVEMENT">Needs Improvement</option>
        </select>
        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={selectClass}>
          <option value="desc">Score: highest first</option>
          <option value="asc">Score: lowest first</option>
        </select>
      </div>

      {loading && <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!loading && !error && filtered.length === 0 && <p className="text-slate-400 text-sm">No reports match your filters.</p>}

      <div className="flex flex-col gap-2">
        {filtered.map((r, idx) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            whileHover={{ y: -2 }}
            onClick={() => setSelectedReport(r)}
            className="glass-card p-4 flex items-center gap-4 flex-wrap cursor-pointer hover:border-white/20 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {r.internName?.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-[140px]">
              <div className="text-sm font-semibold">{r.internName}</div>
              <div className="text-xs text-slate-400">{r.internshipTitle}</div>
            </div>

            <div className="flex-1 min-w-[140px]">
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full" style={{ width: `${r.readinessScore}%` }} />
              </div>
            </div>

            <div className="text-lg font-bold w-10 text-right">{r.readinessScore}</div>

            <span className={`pill ${categoryPill[r.category] || "bg-slate-500/10 text-slate-400"}`}>
              {r.category?.replace("_", " ")}
            </span>

            <div className="text-xs text-slate-500 w-24">{r.generatedAt?.split("T")[0]}</div>

            <button
              onClick={(e) => handleDownload(r.enrollmentId, e)}
              className="inline-flex items-center gap-1 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
            >
              <Download size={13} /> PDF
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedReport(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="relative glass-card bg-bg1 w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-1">
                <h2 className="text-lg font-bold">{selectedReport.internName}'s Performance Report</h2>
                <button onClick={() => setSelectedReport(null)} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
              </div>
              <p className="text-sm text-slate-400 mb-5">
                {selectedReport.internshipTitle} · Generated {selectedReport.generatedAt?.split("T")[0]}
              </p>

              <div className="flex items-center gap-3 mb-5">
                <div className="text-4xl font-bold" style={{ textShadow: "0 0 30px rgba(91,158,232,0.35)" }}>
                  {selectedReport.readinessScore}<span className="text-lg text-slate-400">/100</span>
                </div>
                <span className={`pill ${categoryPill[selectedReport.category]}`}>{selectedReport.category?.replace("_", " ")}</span>
              </div>

              <div className="mb-4">
                <div className="text-[10px] uppercase tracking-wide text-slate-500 mb-1.5">Summary</div>
                <p className="text-sm text-slate-300">{selectedReport.summary}</p>
              </div>
              <div className="mb-4">
                <div className="text-[10px] uppercase tracking-wide text-slate-500 mb-1.5">Strengths</div>
                <p className="text-sm text-slate-300">{selectedReport.strengths}</p>
              </div>
              <div className="mb-5">
                <div className="text-[10px] uppercase tracking-wide text-slate-500 mb-1.5">Areas for Improvement</div>
                <p className="text-sm text-slate-300">{selectedReport.improvements}</p>
              </div>

              <div className="flex justify-end gap-2">
                <button onClick={() => setSelectedReport(null)} className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">Close</button>
                <button onClick={(e) => handleDownload(selectedReport.enrollmentId, e)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition">
                  Download PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Reports;