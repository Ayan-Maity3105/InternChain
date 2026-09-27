import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Spinner, Alert } from "react-bootstrap";
import { Plus } from "lucide-react";
import CreateInternshipModal from "../components/CreateInternshipModal";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getTasks } from "../api/taskApi";
import { motion } from "framer-motion";

function Internships() {
  const [internships, setInternships] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    setLoading(true);
    setError("");
    try {
      const [internshipsRes, tasksRes] = await Promise.all([
        getInternships(),
        getTasks(),
      ]);
      const allInternships = internshipsRes.data;
      const allTasks = tasksRes.data;
      setInternships(allInternships);

      const enrollmentResults = await Promise.all(
        allInternships.map((i) =>
          getInternshipEnrollments(i.id).catch(() => ({ data: [] })),
        ),
      );
      const statsMap = {};
      allInternships.forEach((internship, idx) => {
        const enrollments = enrollmentResults[idx].data;
        const enrollmentIds = enrollments.map((e) => e.id);
        const relatedTasks = allTasks.filter((t) =>
          enrollmentIds.includes(t.enrollmentId),
        );
        const pending = relatedTasks.filter(
          (t) => t.status === "PENDING" || t.status === "IN_PROGRESS",
        ).length;
        statsMap[internship.id] = {
          internCount: enrollments.length,
          taskCount: relatedTasks.length,
          pendingCount: pending,
        };
      });
      setStats(statsMap);
    } catch (err) {
      setError("Failed to load internships.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-6"
      >
        <h1 className="text-2xl font-bold">Internships</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition whitespace-nowrap"
        >
          <Plus size={16} /> Create Internship
        </button>
      </motion.div>

      {loading && <Spinner animation="border" />}
      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && internships.length === 0 && (
        <p className="text-slate-400 text-sm">
          No internships yet. Create your first one.
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {internships.map((internship, idx) => {
          const s = stats[internship.id] || {};
          const badgeColor = {
            OPEN: "bg-amber-500/10 text-amber-400",
            ACTIVE: "bg-emerald-500/10 text-emerald-400",
            COMPLETED: "bg-slate-500/10 text-slate-400",
          }[internship.status];
          return (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() =>
                navigate(`/dashboard/internships/${internship.id}`)
              }
              className="glass-card p-5 cursor-pointer hover:border-white/20 transition-colors"
            >
              <div className="flex justify-between items-center mb-3">
                <span className="pill bg-white/5 text-slate-300">
                  {internship.domain}
                </span>
                <span className={`pill ${badgeColor}`}>
                  {internship.status}
                </span>
              </div>
              <div className="font-semibold text-lg mb-3">
                {internship.title}
              </div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-slate-400">
                  Interns:{" "}
                  <b className="text-slate-100">{s.internCount ?? 0}</b>
                </span>
                <span className="text-slate-400">
                  Tasks: <b className="text-slate-100">{s.taskCount ?? 0}</b>
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-white/5 text-xs">
                <span className="text-slate-400">
                  Ends {internship.endDate}
                </span>
                <span className="text-cyan-400 font-medium">Manage →</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <CreateInternshipModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={() => {
          setShowCreateModal(false);
          fetchInternships();
        }}
      />
    </div>
  );
}

export default Internships;
