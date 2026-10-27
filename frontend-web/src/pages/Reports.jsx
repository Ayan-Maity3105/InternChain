import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Sparkles, ChevronDown, MessageSquarePlus } from "lucide-react";
import { getAllReports, getReportPdf, generateReport } from "../api/reportApi";
import { getInterns, getInternEnrollments } from "../api/internApi";
import { getInternships } from "../api/internshipApi";
import { getFeedback } from "../api/feedbackApi";

const categoryPill = {
  EXCELLENT: "bg-emerald-500/10 text-emerald-400",
  GOOD: "bg-cyan-500/10 text-cyan-400",
  AVERAGE: "bg-amber-500/10 text-amber-400",
  NEEDS_IMPROVEMENT: "bg-red-500/10 text-red-400",
};

const READY_PREVIEW = 5;

function Reports() {
  const [reports, setReports] = useState([]);
  const [readyList, setReadyList] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedReport, setSelectedReport] = useState(null);

  const [readyOpen, setReadyOpen] = useState(true);
  const [showAllReady, setShowAllReady] = useState(false);
  const [generatingId, setGeneratingId] = useState(null);
  const [genError, setGenError] = useState("");
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const [reportsRes, internsRes, internshipsRes] = await Promise.all([
        getAllReports(), getInterns(), getInternships(),
      ]);
      setInternships(internshipsRes.data);

      const enrollmentResults = await Promise.all(
        internsRes.data.map((i) => getInternEnrollments(i.id).catch(() => ({ data: [] })))
      );
      const enrollmentMap = {};
      internsRes.data.forEach((intern, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          const internship = internshipsRes.data.find((ins) => ins.id === en.internshipId);
          enrollmentMap[en.id] = {
            enrollmentId: en.id,
            status: en.status,
            internName: intern.name,
            internshipTitle: internship?.title || "—",
            internshipId: internship?.id,
          };
        });
      });

      setReports(reportsRes.data.map((r) => ({
        ...r,
        internName: enrollmentMap[r.enrollmentId]?.internName || `Enrollment #${r.enrollmentId}`,
        internshipTitle: enrollmentMap[r.enrollmentId]?.internshipTitle || "—",
        internshipId: enrollmentMap[r.enrollmentId]?.internshipId,
      })));

      // enrollments that finished but have no report yet
      const reportedIds = new Set(reportsRes.data.map((r) => r.enrollmentId));
      const candidates = Object.values(enrollmentMap).filter(
        (e) => (e.status === "COMPLETED" || e.status === "CERTIFICATE_ISSUED") && !reportedIds.has(e.enrollmentId)
      );
      const feedbackChecks = await Promise.all(
        candidates.map((c) => getFeedback(c.enrollmentId).then(() => true).catch(() => false))
      );
      setReadyList(candidates.map((c, idx) => ({ ...c, hasFeedback: feedbackChecks[idx] })));
    } catch (err) {
      setError("Failed to load reports.");
    } finally { setLoading(false); }
  };

  const handleGenerate = async (item) => {
    setGenError("");
    setGeneratingId(item.enrollmentId);
    try {
      const res = await generateReport(item.enrollmentId);
      const newReport = {
        ...res.data,
        enrollmentId: res.data.enrollmentId ?? item.enrollmentId,
        internName: item.internName,
        internshipTitle: item.internshipTitle,
        internshipId: item.internshipId,
      };
      setReports((prev) => [newReport, ...prev]);
      setReadyList((prev) => prev.filter((r) => r.enrollmentId !== item.enrollmentId));
      setSelectedReport(newReport);
    } catch (err) {
      setGenError(err.response?.data?.message || "Failed to generate report. Please try again.");
    } finally { setGeneratingId(null); }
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
    const list = reports.filter((r) => {
      if (internshipFilter !== "ALL" && String(r.internshipId) !== internshipFilter) return false;
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      return true;
    });
    return [...list].sort((a, b) =>
      sortOrder === "desc" ? b.readinessScore - a.readinessScore : a.readinessScore - b.readinessScore
    );
  }, [reports, internshipFilter, categoryFilter, sortOrder]);

  const visibleReady = showAllReady ? readyList : readyList.slice(0, READY_PREVIEW);
  const selectClass =
    "w-full sm:w-auto bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">Reports</h1>
        <p className="text-sm text-slate-400 mt-1">Readiness scores generated from real task performance.</p>
      </motion.div>

      {/* Ready to generate */}
      {!loading && readyList.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card mb-5 overflow-hidden"
        >
          <button
            onClick={() => setReadyOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.02] transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles size={16} className="text-cyan-400 shrink-0" />
              <span className="font-semibold text-sm">Ready to generate</span>
              <span className="pill bg-cyan-500/10 text-cyan-400">{readyList.length}</span>
            </div>
            <motion.div animate={{ rotate: readyOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown size={16} className="text-slate-400" />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {readyOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 flex flex-col gap-2">
                  {genError && <p className="text-red-400 text-sm">{genError}</p>}

                  {visibleReady.map((item) => {
                    const isGenerating = generatingId === item.enrollmentId;
                    return (
                      <div
                        key={item.enrollmentId}
                        className="flex items-center gap-3 flex-wrap bg-bg2 border border-white/[0.06] rounded-lg p-3"
                      >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold shrink-0">
                          {item.internName?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1 basis-40">
                          <div className="text-sm font-semibold truncate">{item.internName}</div>
                          <div className="text-xs text-slate-400 truncate">{item.internshipTitle}</div>
                        </div>

                        {item.hasFeedback ? (
                          <button
                            onClick={() => handleGenerate(item)}
                            disabled={generatingId !== null}
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50"
                          >
                            {isGenerating ? (
                              <>
                                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Analysing…
                              </>
                            ) : (
                              <>
                                <Sparkles size={14} /> Generate report
                              </>
                            )}
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="pill bg-amber-500/10 text-amber-400">Feedback needed</span>
                            <button
                              onClick={() => navigate("/dashboard/feedback")}
                              className="inline-flex items-center gap-1.5 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                            >
                              <MessageSquarePlus size={13} /> Give feedback
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {generatingId !== null && (
                    <p className="text-xs text-slate-500">
                      The AI analysis can take a few seconds. Keep this page open.
                    </p>
                  )}

                  {readyList.length > READY_PREVIEW && (
                    <button
                      onClick={() => setShowAllReady((s) => !s)}
                      className="self-start text-xs text-cyan-400 hover:underline mt-1"
                    >
                      {showAllReady ? "Show fewer" : `Show ${readyList.length - READY_PREVIEW} more`}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-5">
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

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!loading && !error && reports.length === 0 && readyList.length === 0 && (
        <p className="text-slate-400 text-sm">
          No reports yet. Complete an enrollment and submit mentor feedback to generate one.
        </p>
      )}
      {!loading && !error && reports.length > 0 && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">No reports match your filters.</p>
      )}

      <div className="flex flex-col gap-2">
        {filtered.map((r, idx) => (
          <motion.div
            key={r.id ?? r.enrollmentId}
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
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full"
                  style={{ width: `${r.readinessScore}%` }}
                />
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
                <button onClick={() => setSelectedReport(null)} className="p-1 rounded-lg hover:bg-white/5">
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm text-slate-400 mb-5">
                {selectedReport.internshipTitle} · Generated {selectedReport.generatedAt?.split("T")[0]}
              </p>

              <div className="flex items-center gap-3 mb-5">
                <div className="text-4xl font-bold" style={{ textShadow: "0 0 30px rgba(91,158,232,0.35)" }}>
                  {selectedReport.readinessScore}
                  <span className="text-lg text-slate-400">/100</span>
                </div>
                <span className={`pill ${categoryPill[selectedReport.category]}`}>
                  {selectedReport.category?.replace("_", " ")}
                </span>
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
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition"
                >
                  Close
                </button>
                <button
                  onClick={(e) => handleDownload(selectedReport.enrollmentId, e)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
                >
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