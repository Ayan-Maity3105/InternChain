import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, Star, CheckSquare, Clock, Gauge, X } from "lucide-react";
import { getIntern, getInternEnrollments } from "../api/internApi";
import { getInternship } from "../api/internshipApi";
import { updateEnrollmentStatus } from "../api/enrollmentApi";
import { getTasks } from "../api/taskApi";
import { getReport, generateReport } from "../api/reportApi";
import { issueCertificate, getCertificatePdf } from "../api/certificateApi";
import AssignTaskModal from "../components/AssignTaskModal";

const enrollmentPill = {
  ONGOING: "bg-cyan-500/10 text-cyan-400",
  COMPLETED: "bg-amber-500/10 text-amber-400",
  CERTIFICATE_ISSUED: "bg-emerald-500/10 text-emerald-400",
  TERMINATED: "bg-red-500/10 text-red-400",
};
const taskPill = {
  PENDING: "bg-slate-500/10 text-slate-400",
  IN_PROGRESS: "bg-cyan-500/10 text-cyan-400",
  SUBMITTED: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
};
const categoryPill = {
  EXCELLENT: "bg-emerald-500/10 text-emerald-400",
  GOOD: "bg-cyan-500/10 text-cyan-400",
  AVERAGE: "bg-amber-500/10 text-amber-400",
  NEEDS_IMPROVEMENT: "bg-red-500/10 text-red-400",
};

function EnrollmentSummaryCard({ enrollment, internship, tasks, report, onClick, index }) {
  const pendingCount = tasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS").length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="glass-card p-5 cursor-pointer hover:border-white/20 transition-colors"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-base font-semibold">{internship?.title}</div>
          <div className="text-xs text-slate-400">{internship?.domain}</div>
        </div>
        <span className={`pill ${enrollmentPill[enrollment.status]}`}>{enrollment.status.replace("_", " ")}</span>
      </div>
      <div className="flex justify-between text-center py-2 border-y border-white/[0.06]">
        <div className="flex-1">
          <div className="text-[10px] text-slate-500 uppercase">Enrollment</div>
          <div className="text-base font-bold">#{enrollment.id}</div>
        </div>
        <div className="flex-1 border-x border-white/[0.06]">
          <CheckSquare size={13} className="mx-auto text-emerald-400 mb-1" />
          <div className="text-base font-bold">{tasks.length}</div>
          <div className="text-[10px] text-slate-500">Tasks</div>
        </div>
        <div className="flex-1 border-r border-white/[0.06]">
          <Clock size={13} className="mx-auto text-amber-400 mb-1" />
          <div className="text-base font-bold">{pendingCount}</div>
          <div className="text-[10px] text-slate-500">Pending</div>
        </div>
        <div className="flex-1">
          <Gauge size={13} className="mx-auto text-cyan-400 mb-1" />
          <div className="text-base font-bold">{report ? report.readinessScore : "—"}</div>
          <div className="text-[10px] text-slate-500">Score</div>
        </div>
      </div>
    </motion.div>
  );
}

function EnrollmentDetailModal({ enrollment, internship, tasks, report, onClose, onUpdate, onAddTask }) {
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!enrollment) return null;

  const handleMarkCompleted = async () => {
    setActionLoading(true);
    try { await updateEnrollmentStatus(enrollment.id, "COMPLETED"); onUpdate(enrollment.id, { status: "COMPLETED" }); }
    catch { setError("Failed to update enrollment."); }
    finally { setActionLoading(false); }
  };
  const handleGenerateReport = async () => {
    setActionLoading(true);
    try { const res = await generateReport(enrollment.id); onUpdate(enrollment.id, { _report: res.data }); }
    catch (err) { setError(err.response?.data?.message || "Failed to generate report. Feedback must be submitted first."); }
    finally { setActionLoading(false); }
  };
  const handleIssueCertificate = async () => {
    setActionLoading(true);
    try { await issueCertificate(enrollment.id); onUpdate(enrollment.id, { status: "CERTIFICATE_ISSUED" }); }
    catch (err) { setError(err.response?.data?.message || "Failed to issue certificate."); }
    finally { setActionLoading(false); }
  };
  const handleDownloadCertificate = async () => {
    try {
      const response = await getCertificatePdf(enrollment.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url; link.setAttribute("download", `certificate-${enrollment.id}.pdf`);
      document.body.appendChild(link); link.click(); link.remove();
    } catch { setError("Failed to download certificate."); }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }}
          className="relative glass-card bg-bg1 w-full max-w-2xl p-6 max-h-[85vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">{internship?.title}</h2>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
          </div>

          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

          <div className="flex justify-between items-center flex-wrap gap-2 mb-4">
            <span className={`pill ${enrollmentPill[enrollment.status]}`}>{enrollment.status.replace("_", " ")}</span>
            <div className="flex gap-2 flex-wrap">
              {enrollment.status === "ONGOING" && (
                <button onClick={handleMarkCompleted} disabled={actionLoading}
                  className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
                  Mark as Completed
                </button>
              )}
              {enrollment.status === "COMPLETED" && (
                <button onClick={handleIssueCertificate} disabled={actionLoading}
                  className="text-sm font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition disabled:opacity-50">
                  Issue Certificate
                </button>
              )}
              {enrollment.status === "CERTIFICATE_ISSUED" && (
                <button onClick={handleDownloadCertificate}
                  className="text-sm font-medium border border-emerald-400/40 text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition">
                  Download Certificate
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
            {[["Enrollment ID", `#${enrollment.id}`], ["Start Date", internship?.startDate], ["End Date", internship?.endDate], ["Enrolled At", enrollment.enrolledAt?.split("T")[0] || "—"]].map(([label, value]) => (
              <div key={label} className="bg-bg2 border border-white/[0.06] rounded-lg p-2">
                <div className="text-[10px] text-slate-500 uppercase">{label}</div>
                <div className="text-sm font-semibold">{value}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold">Tasks</h3>
                <button onClick={onAddTask} className="inline-flex items-center gap-1 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition">
                  <Plus size={13} /> Add Task
                </button>
              </div>
              {tasks.length === 0 ? (
                <p className="text-slate-400 text-sm">No tasks assigned yet.</p>
              ) : (
                <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                  {tasks.map((t) => (
                    <div key={t.id} className="flex justify-between items-center py-2 border-b border-white/[0.06]">
                      <div>
                        <div className="text-sm font-semibold">{t.title}</div>
                        <div className="text-[11px] text-slate-500">Due {t.dueDate}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {t.rating && <span className="inline-flex items-center gap-1 text-amber-400 text-sm"><Star size={12} fill="currentColor" /> {t.rating}</span>}
                        <span className={`pill ${taskPill[t.status]}`}>{t.status.replace("_", " ")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-bg2 border border-white/[0.06] rounded-xl p-4">
              <h3 className="text-sm font-semibold mb-3">Performance Snapshot</h3>
              {report ? (
                <>
                  <div className="text-4xl font-bold mb-2" style={{ textShadow: "0 0 30px rgba(91,158,232,0.35)" }}>
                    {report.readinessScore}<span className="text-lg text-slate-400">/100</span>
                  </div>
                  <span className={`pill ${categoryPill[report.category]} mb-3 inline-block`}>{report.category?.replace("_", " ")}</span>
                  <button onClick={() => navigate("/dashboard/reports")}
                    className="w-full mt-2 text-sm font-medium border border-cyan-400/40 text-cyan-400 px-3 py-2 rounded-lg hover:bg-cyan-500/10 transition">
                    View Full Report
                  </button>
                </>
              ) : (
                <>
                  <p className="text-slate-400 text-sm mb-3">No report generated yet.</p>
                  {enrollment.status === "COMPLETED" && (
                    <button onClick={handleGenerateReport} disabled={actionLoading}
                      className="w-full text-sm font-semibold px-3 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
                      {actionLoading ? "Generating..." : "Generate Report"}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function InternDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [intern, setIntern] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [internshipMap, setInternshipMap] = useState({});
  const [taskMap, setTaskMap] = useState({});
  const [reportMap, setReportMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeEnrollmentId, setActiveEnrollmentId] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => { fetchData(); }, [id]);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const [internRes, enrollmentsRes] = await Promise.all([getIntern(id), getInternEnrollments(id)]);
      setIntern(internRes.data);
      const allEnrollments = enrollmentsRes.data;
      setEnrollments(allEnrollments);

      const allTasksRes = await getTasks();

      const internshipResults = await Promise.all(allEnrollments.map((e) => getInternship(e.internshipId).catch(() => ({ data: null }))));
      const insMap = {}; allEnrollments.forEach((e, idx) => { insMap[e.id] = internshipResults[idx].data; });
      setInternshipMap(insMap);

      const tMap = {}; allEnrollments.forEach((e) => { tMap[e.id] = allTasksRes.data.filter((t) => t.enrollmentId === e.id); });
      setTaskMap(tMap);

      const reportResults = await Promise.all(allEnrollments.map((e) => getReport(e.id).catch(() => ({ data: null }))));
      const rMap = {}; allEnrollments.forEach((e, idx) => { rMap[e.id] = reportResults[idx].data; });
      setReportMap(rMap);
    } catch (err) {
      setError("Failed to load intern details.");
    } finally { setLoading(false); }
  };

  const handleEnrollmentUpdate = (enrollmentId, patch) => {
    if (patch._report) { setReportMap({ ...reportMap, [enrollmentId]: patch._report }); return; }
    setEnrollments(enrollments.map((e) => (e.id === enrollmentId ? { ...e, ...patch } : e)));
  };

  const activeEnrollment = enrollments.find((e) => e.id === activeEnrollmentId);

  if (loading) return <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (error && !intern) return <p className="text-red-400 text-sm">{error}</p>;
  if (!intern) return null;

  return (
    <div>
      <button onClick={() => navigate("/dashboard/interns")}
        className="inline-flex items-center gap-1 text-sm border border-white/10 text-slate-300 px-3 py-1.5 rounded-lg hover:bg-white/5 transition mb-5">
        <ArrowLeft size={14} /> Back to interns
      </button>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 mb-6 flex items-center gap-4">
        <div className="w-13 h-13 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-lg font-bold flex-shrink-0" style={{ width: 52, height: 52 }}>
          {intern.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="text-xl font-bold">{intern.name}</div>
          <div className="text-sm text-slate-400">{intern.email} · IC-{intern.id} · {enrollments.length} enrollment{enrollments.length !== 1 ? "s" : ""}</div>
        </div>
      </motion.div>

      {enrollments.length === 0 ? (
        <p className="text-slate-400 text-sm">This intern isn't enrolled in any internship yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((e, idx) => (
            <EnrollmentSummaryCard
              key={e.id}
              enrollment={e}
              internship={internshipMap[e.id]}
              tasks={taskMap[e.id] || []}
              report={reportMap[e.id]}
              index={idx}
              onClick={() => setActiveEnrollmentId(e.id)}
            />
          ))}
        </div>
      )}

      {activeEnrollment && (
        <EnrollmentDetailModal
          enrollment={activeEnrollment}
          internship={internshipMap[activeEnrollment.id]}
          tasks={taskMap[activeEnrollment.id] || []}
          report={reportMap[activeEnrollment.id]}
          onClose={() => setActiveEnrollmentId(null)}
          onUpdate={handleEnrollmentUpdate}
          onAddTask={() => setShowAssignModal(true)}
        />
      )}

      <AssignTaskModal show={showAssignModal} onClose={() => setShowAssignModal(false)} onAssigned={() => { setShowAssignModal(false); fetchData(); }} />
    </div>
  );
}

export default InternDetail;