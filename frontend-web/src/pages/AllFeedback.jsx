import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowLeft, X } from "lucide-react";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getIntern } from "../api/internApi";
import { getFeedback } from "../api/feedbackApi";

const scoreFields = [
  { name: "technicalSkills", label: "Technical Skills" },
  { name: "taskQuality", label: "Task Quality" },
  { name: "communication", label: "Communication" },
  { name: "problemSolving", label: "Problem Solving" },
  { name: "punctuality", label: "Punctuality" },
  { name: "teamCollaboration", label: "Team Collaboration" },
  { name: "learningAttitude", label: "Learning Attitude" },
];

function scoreColor(avg) {
  if (avg >= 8.5) return "bg-emerald-500/10 text-emerald-400";
  if (avg >= 7) return "bg-cyan-500/10 text-cyan-400";
  if (avg >= 5) return "bg-amber-500/10 text-amber-400";
  return "bg-red-500/10 text-red-400";
}

function AllFeedback() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const internshipsRes = await getInternships();
      const enrollmentResults = await Promise.all(
        internshipsRes.data.map((i) => getInternshipEnrollments(i.id).catch(() => ({ data: [] })))
      );

      const allEnrollments = [];
      internshipsRes.data.forEach((internship, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          allEnrollments.push({ ...en, internshipTitle: internship.title });
        });
      });

      const feedbackResults = await Promise.all(
        allEnrollments.map((en) => getFeedback(en.id).then((res) => res.data).catch(() => null))
      );

      const withFeedback = allEnrollments
        .map((en, idx) => ({ enrollment: en, feedback: feedbackResults[idx] }))
        .filter((x) => x.feedback);

      const internResults = await Promise.all(
        withFeedback.map((x) => getIntern(x.enrollment.internId).catch(() => ({ data: { name: `Intern #${x.enrollment.internId}` } })))
      );

      setFeedbackList(withFeedback.map((x, idx) => {
        const avg = scoreFields.reduce((sum, f) => sum + (x.feedback[f.name] || 0), 0) / scoreFields.length;
        return {
          ...x.feedback,
          internshipTitle: x.enrollment.internshipTitle,
          internName: internResults[idx].data.name,
          avgScore: Math.round(avg * 10) / 10,
        };
      }));
    } catch (err) {
      setError("Failed to load feedback.");
    } finally { setLoading(false); }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return feedbackList;
    return feedbackList.filter((f) =>
      f.internName?.toLowerCase().includes(q) ||
      f.internshipTitle?.toLowerCase().includes(q) ||
      f.mentorName?.toLowerCase().includes(q)
    );
  }, [feedbackList, search]);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-start flex-wrap gap-3 mb-6">
        <div>
          <button onClick={() => navigate("/dashboard/feedback")} className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 mb-2 transition">
            <ArrowLeft size={14} /> Back to Feedback
          </button>
          <h1 className="text-2xl font-bold">All Feedback</h1>
          <p className="text-sm text-slate-400 mt-1">{feedbackList.length} feedback record{feedbackList.length !== 1 ? "s" : ""} submitted.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search intern, internship or mentor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
      </motion.div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">{feedbackList.length === 0 ? "No feedback submitted yet." : `No matches for "${search}".`}</p>
      )}

      <div className="flex flex-col gap-2">
        {filtered.map((f, idx) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            whileHover={{ y: -2 }}
            onClick={() => setSelected(f)}
            className="glass-card p-4 flex items-center gap-4 flex-wrap cursor-pointer hover:border-white/20 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {f.internName?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-[160px] flex-1">
              <div className="text-sm font-semibold">{f.internName}</div>
              <div className="text-xs text-slate-400">{f.internshipTitle}</div>
            </div>
            <div className="text-xs text-slate-500 min-w-[120px]">Mentor: {f.mentorName}</div>
            <span className={`pill ${scoreColor(f.avgScore)}`}>Avg: {f.avgScore}/10</span>
            <span className="text-xs font-medium text-cyan-400 ml-auto">View →</span>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="relative glass-card bg-bg1 w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-1">
                <h2 className="text-lg font-bold">{selected.internName}'s Feedback</h2>
                <button onClick={() => setSelected(null)} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
              </div>
              <p className="text-sm text-slate-400 mb-5">{selected.internshipTitle} · by {selected.mentorName} ({selected.mentorEmail})</p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {scoreFields.map((f) => (
                  <div key={f.name} className="bg-bg2 border border-white/[0.06] rounded-lg p-3">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">{f.label}</div>
                    <div className="text-lg font-bold">{selected[f.name]}<span className="text-xs text-slate-500">/10</span></div>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-wide text-slate-500 mb-1.5">Overall Comment</div>
                <p className="text-sm text-slate-300">{selected.overallComment || "—"}</p>
              </div>

              <div className="flex justify-end mt-5">
                <button onClick={() => setSelected(null)} className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AllFeedback;