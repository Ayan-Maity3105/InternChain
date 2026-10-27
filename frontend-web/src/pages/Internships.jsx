import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Search } from "lucide-react";
import CreateInternshipModal from "../components/CreateInternshipModal";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getTasks } from "../api/taskApi";

const statusPill = {
  OPEN: "bg-amber-500/10 text-amber-400",
  ACTIVE: "bg-emerald-500/10 text-emerald-400",
  COMPLETED: "bg-slate-500/10 text-slate-400",
};

function Internships() {
  const [internships, setInternships] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    setLoading(true);
    setError("");
    try {
      const [internshipsRes, tasksRes] = await Promise.all([getInternships(), getTasks()]);
      const allInternships = internshipsRes.data;
      const allTasks = tasksRes.data;
      setInternships(allInternships);

      const enrollmentResults = await Promise.all(
        allInternships.map((i) => getInternshipEnrollments(i.id).catch(() => ({ data: [] })))
      );
      const statsMap = {};
      allInternships.forEach((internship, idx) => {
        const enrollments = enrollmentResults[idx].data;
        const enrollmentIds = enrollments.map((e) => e.id);
        const relatedTasks = allTasks.filter((t) => enrollmentIds.includes(t.enrollmentId));
        const pending = relatedTasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS").length;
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internships.filter((i) => {
      const matchesSearch =
        !q || i.title?.toLowerCase().includes(q) || i.domain?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "ALL" || i.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [internships, search, statusFilter]);

  const activeCount = internships.filter((i) => i.status === "ACTIVE").length;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center gap-3 mb-5"
      >
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold">Internships</h1>
          <p className="text-sm text-slate-400 mt-1 hidden sm:block">
            {internships.length} internship{internships.length !== 1 ? "s" : ""} · {activeCount} active
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl hover:opacity-90 transition whitespace-nowrap"
        >
          <Plus size={15} />
          <span className="hidden sm:inline">Create Internship</span>
          <span className="sm:hidden">Create</span>
        </button>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-2 mb-5">
        <div className="relative flex-1 sm:flex-none sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search by title or domain"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
        >
          <option value="ALL">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!loading && !error && internships.length === 0 && (
        <p className="text-slate-400 text-sm">No internships yet. Create your first one.</p>
      )}
      {!loading && !error && internships.length > 0 && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">No internships match your search.</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((internship, idx) => {
          const s = stats[internship.id] || {};
          return (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(`/dashboard/internships/${internship.id}`)}
              className="glass-card p-5 cursor-pointer hover:border-white/20 transition-colors"
            >
              <div className="flex justify-between items-center mb-3">
                <span className="pill bg-white/5 text-slate-300">{internship.domain}</span>
                <span className={`pill ${statusPill[internship.status] || "bg-slate-500/10 text-slate-400"}`}>
                  {internship.status}
                </span>
              </div>
              <div className="font-semibold text-lg mb-3">{internship.title}</div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-slate-400">
                  Interns: <b className="text-slate-100">{s.internCount ?? 0}</b>
                </span>
                <span className="text-slate-400">
                  Tasks: <b className="text-slate-100">{s.taskCount ?? 0}</b>
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-white/5 text-xs">
                <span className="text-slate-400">Ends {internship.endDate}</span>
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