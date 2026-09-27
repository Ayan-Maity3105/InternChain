import { useState, useEffect, useMemo } from "react";
import { Plus, Star } from "lucide-react";
import { getTasks } from "../api/taskApi";
import { getInterns, getInternEnrollments } from "../api/internApi";
import { getInternships } from "../api/internshipApi";
import AssignTaskModal from "../components/AssignTaskModal";
import TaskReviewModal from "../components/TaskReviewModal";
import { motion } from "framer-motion";

const statusPill = {
  PENDING: "bg-slate-500/10 text-slate-400",
  IN_PROGRESS: "bg-cyan-500/10 text-cyan-400",
  SUBMITTED: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [interns, setInterns] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [internFilter, setInternFilter] = useState("ALL");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [reviewTask, setReviewTask] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const [tasksRes, internsRes, internshipsRes] = await Promise.all([getTasks(), getInterns(), getInternships()]);
      setInternships(internshipsRes.data);
      setInterns(internsRes.data);

      const enrollmentResults = await Promise.all(
        internsRes.data.map((i) => getInternEnrollments(i.id).catch(() => ({ data: [] })))
      );
      const enrollmentMap = {};
      internsRes.data.forEach((intern, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          const internship = internshipsRes.data.find((ins) => ins.id === en.internshipId);
          enrollmentMap[en.id] = { internName: intern.name, internshipTitle: internship?.title || "—", internId: intern.id, internshipId: internship?.id };
        });
      });

      setTasks(tasksRes.data.map((t) => ({
        ...t,
        internName: enrollmentMap[t.enrollmentId]?.internName || `Enrollment #${t.enrollmentId}`,
        internshipTitle: enrollmentMap[t.enrollmentId]?.internshipTitle || "—",
        internId: enrollmentMap[t.enrollmentId]?.internId,
        internshipId: enrollmentMap[t.enrollmentId]?.internshipId,
      })));
    } catch (err) {
      setError("Failed to load tasks.");
    } finally { setLoading(false); }
  };

  const needsAttentionCount = tasks.filter((t) => t.status === "SUBMITTED").length;

  const filtered = useMemo(() => tasks.filter((t) => {
    if (tab === "attention" && t.status !== "SUBMITTED") return false;
    if (internFilter !== "ALL" && String(t.internId) !== internFilter) return false;
    if (internshipFilter !== "ALL" && String(t.internshipId) !== internshipFilter) return false;
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    if (dateFilter && t.dueDate !== dateFilter) return false;
    return true;
  }), [tasks, tab, internFilter, internshipFilter, statusFilter, dateFilter]);

  const selectClass = "bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-start flex-wrap gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-slate-400 mt-1">Assign work, track progress and review submissions.</p>
        </div>
        <button onClick={() => setShowAssignModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition whitespace-nowrap">
          <Plus size={16} /> Assign task
        </button>
      </motion.div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab("all")}
          className={`px-4 py-1.5 text-sm rounded-lg transition ${tab === "all" ? "bg-cyan-500 text-white" : "border border-white/10 text-slate-300 hover:bg-white/5"}`}>
          All tasks
        </button>
        <button onClick={() => setTab("attention")}
          className={`px-4 py-1.5 text-sm rounded-lg transition ${tab === "attention" ? "bg-cyan-500 text-white" : "border border-white/10 text-slate-300 hover:bg-white/5"}`}>
          Needs attention ({needsAttentionCount})
        </button>
      </div>

      {tab === "all" && (
        <div className="flex flex-wrap gap-2 mb-5">
          <select value={internFilter} onChange={(e) => setInternFilter(e.target.value)} className={selectClass}>
            <option value="ALL">All interns</option>
            {interns.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <select value={internshipFilter} onChange={(e) => setInternshipFilter(e.target.value)} className={selectClass}>
            <option value="ALL">All internships</option>
            {internships.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className={selectClass} />
        </div>
      )}

      {loading && <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!loading && !error && filtered.length === 0 && <p className="text-slate-400 text-sm">No tasks found.</p>}

      {!loading && filtered.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {["Task", "Intern", "Internship", "Due", "Status", "Rating"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}
                    onClick={() => t.status === "SUBMITTED" && setReviewTask(t)}
                    className={`border-b border-white/[0.06] transition ${t.status === "SUBMITTED" ? "cursor-pointer hover:bg-white/[0.02]" : ""}`}>
                    <td className="px-4 py-3 text-sm font-semibold">{t.title}</td>
                    <td className="px-4 py-3 text-sm">{t.internName}</td>
                    <td className="px-4 py-3 text-sm text-slate-400">{t.internshipTitle}</td>
                    <td className="px-4 py-3 text-sm text-slate-400">{t.dueDate}</td>
                    <td className="px-4 py-3"><span className={`pill ${statusPill[t.status]}`}>{t.status.replace("_", " ")}</span></td>
                    <td className="px-4 py-3 text-sm">
                      {t.rating ? (
                        <span className="inline-flex items-center gap-1 text-amber-400"><Star size={13} fill="currentColor" /> {t.rating}</span>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <AssignTaskModal show={showAssignModal} onClose={() => setShowAssignModal(false)} onAssigned={() => { setShowAssignModal(false); fetchData(); }} />
      <TaskReviewModal task={reviewTask} onClose={() => setReviewTask(null)} onReviewed={() => { setReviewTask(null); fetchData(); }} />
    </div>
  );
}

export default Tasks;