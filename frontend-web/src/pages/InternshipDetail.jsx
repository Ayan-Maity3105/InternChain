import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronRight, Users, CheckSquare } from "lucide-react";
import {
  getInternship,
  getInternshipEnrollments,
  updateInternshipStatus,
} from "../api/internshipApi";
import { getIntern } from "../api/internApi";

const statusPill = {
  OPEN: "bg-amber-500/10 text-amber-400",
  ACTIVE: "bg-cyan-500/10 text-cyan-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
};
const enrollmentPill = {
  ONGOING: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-cyan-500/10 text-cyan-400",
  CERTIFICATE_ISSUED: "bg-emerald-500/10 text-emerald-400",
  TERMINATED: "bg-red-500/10 text-red-400",
};

function InternshipDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [internship, setInternship] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [internshipRes, enrollmentsRes] = await Promise.all([
        getInternship(id),
        getInternshipEnrollments(id),
      ]);
      setInternship(internshipRes.data);

      const rawEnrollments = enrollmentsRes.data;
      const internResults = await Promise.all(
        rawEnrollments.map((e) =>
          getIntern(e.internId).catch(() => ({
            data: { name: `Intern #${e.internId}`, email: "" },
          })),
        ),
      );
      setEnrollments(
        rawEnrollments.map((e, idx) => ({
          ...e,
          internName: internResults[idx].data.name,
          internEmail: internResults[idx].data.email,
        })),
      );
    } catch (err) {
      setError("Failed to load internship details.");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async () => {
    setUpdating(true);
    try {
      await updateInternshipStatus(id, "COMPLETED");
      setInternship({ ...internship, status: "COMPLETED" });
    } catch (err) {
      setError("Failed to mark internship as completed.");
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkActive = async () => {
    setUpdating(true);
    try {
      await updateInternshipStatus(id, "ACTIVE");
      setInternship({ ...internship, status: "ACTIVE" });
    } catch (err) {
      setError("Failed to mark internship as active.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-10">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (error && !internship)
    return <p className="text-red-400 text-sm">{error}</p>;
  if (!internship) return null;

  return (
    <div>
      <button
        onClick={() => navigate("/dashboard/internships")}
        className="inline-flex items-center gap-1 text-sm border border-white/10 text-slate-300 px-3 py-1.5 rounded-lg hover:bg-white/5 transition mb-5"
      >
        <ArrowLeft size={14} /> Back to internships
      </button>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start flex-wrap gap-3 mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold mb-1">{internship.title}</h1>
          <p className="text-sm text-slate-400">
            {internship.domain} · {internship.startDate} → {internship.endDate}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`pill ${statusPill[internship.status]}`}>
            {internship.status}
          </span>
          {internship.status === "OPEN" && (
            <button
              onClick={handleMarkActive}
              disabled={updating}
              className="text-sm font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition disabled:opacity-50"
            >
              {updating ? "Updating..." : "Mark as Active"}
            </button>
          )}
          {internship.status === "ACTIVE" && (
            <button
              onClick={handleMarkCompleted}
              disabled={updating}
              className="text-sm font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition disabled:opacity-50"
            >
              {updating ? "Updating..." : "Mark as Completed"}
            </button>
          )}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-card p-5"
        >
          <h2 className="text-base font-semibold mb-4">Enrolled Interns</h2>
          {enrollments.length === 0 ? (
            <p className="text-slate-400 text-sm">No interns enrolled yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {enrollments.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between p-3 bg-bg2 border border-white/[0.06] rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {e.internName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        {e.internName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {e.internEmail}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`pill ${enrollmentPill[e.status]}`}>
                      {e.status.replace("_", " ")}
                    </span>
                    <button
                      onClick={() => navigate("/dashboard/enrollments")}
                      className="inline-flex items-center gap-1 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                    >
                      View <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-card p-5"
          >
            <div className="text-[10px] uppercase tracking-wide text-slate-500 mb-2">
              About
            </div>
            <p className="text-sm text-slate-300">
              {internship.description || "No description provided."}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-5"
          >
            {[
              ["Programme ID", `IC-${internship.id}`],
              ["Domain", internship.domain],
              ["Interns", enrollments.length],
              ["Duration", `${internship.startDate} → ${internship.endDate}`],
            ].map(([label, value], idx, arr) => (
              <div
                key={label}
                className={`flex justify-between py-2 ${idx < arr.length - 1 ? "border-b border-white/[0.06]" : ""}`}
              >
                <span className="text-sm text-slate-400">{label}</span>
                <span className="text-sm font-semibold text-right">
                  {value}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default InternshipDetail;
