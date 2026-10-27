import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, UserPlus, ChevronRight } from "lucide-react";
import { getInterns, getInternEnrollments } from "../api/internApi";
import { getInternships } from "../api/internshipApi";
import AddInternModal from "../components/AddInternModal";

const statusPill = {
  ONGOING: "bg-cyan-500/10 text-cyan-400",
  COMPLETED: "bg-amber-500/10 text-amber-400",
  CERTIFICATE_ISSUED: "bg-emerald-500/10 text-emerald-400",
  TERMINATED: "bg-red-500/10 text-red-400",
};

function Interns() {
  const [interns, setInterns] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [internsRes, internshipsRes] = await Promise.all([getInterns(), getInternships()]);
      const allInterns = internsRes.data;
      setInternships(internshipsRes.data);

      const enrollmentResults = await Promise.all(
        allInterns.map((i) => getInternEnrollments(i.id).catch(() => ({ data: [] })))
      );
      const enriched = allInterns.map((intern, idx) => {
        const enrollments = enrollmentResults[idx].data;
        const latest = enrollments[enrollments.length - 1];
        const internship = internshipsRes.data.find((ins) => ins.id === latest?.internshipId);
        return {
          ...intern,
          enrollmentStatus: latest?.status || null,
          internshipId: internship?.id || null,
          internshipTitle: internship?.title || "—",
          domain: internship?.domain || "—",
        };
      });
      setInterns(enriched);
    } catch (err) {
      setError("Failed to load interns.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return interns.filter((i) => {
      const matchesSearch = !q || i.name?.toLowerCase().includes(q) || i.email?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "ALL" || i.enrollmentStatus === statusFilter;
      const matchesInternship = internshipFilter === "ALL" || String(i.internshipId) === internshipFilter;
      return matchesSearch && matchesStatus && matchesInternship;
    });
  }, [interns, search, statusFilter, internshipFilter]);

  const programmeCount = new Set(interns.map((i) => i.internshipId).filter(Boolean)).size;
  const selectClass =
    "w-full sm:w-auto bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  const StatusPill = ({ status }) => (
    <span className={`pill ${statusPill[status] || "bg-slate-500/10 text-slate-400"}`}>
      {status ? status.replace("_", " ") : "Unassigned"}
    </span>
  );

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center gap-3 mb-5"
      >
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold">Interns</h1>
          <p className="text-sm text-slate-400 mt-1">
            {interns.length} {interns.length === 1 ? "person" : "people"} across {programmeCount} programme
            {programmeCount !== 1 ? "s" : ""}.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl hover:opacity-90 transition whitespace-nowrap"
        >
          <UserPlus size={15} />
          <span className="hidden sm:inline">Add Intern</span>
          <span className="sm:hidden">Add</span>
        </button>
      </motion.div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-5">
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
          <option value="ALL">All statuses</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CERTIFICATE_ISSUED">Certificate Issued</option>
          <option value="TERMINATED">Terminated</option>
        </select>
        <select value={internshipFilter} onChange={(e) => setInternshipFilter(e.target.value)} className={selectClass}>
          <option value="ALL">All internships</option>
          {internships.map((i) => (
            <option key={i.id} value={i.id}>{i.title}</option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">No interns match your filters.</p>
      )}

      {/* Mobile: stacked cards */}
      {!loading && filtered.length > 0 && (
        <div className="md:hidden flex flex-col gap-2">
          {filtered.map((i, idx) => (
            <motion.div
              key={i.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => navigate(`/dashboard/interns/${i.id}`)}
              className="glass-card p-4 cursor-pointer active:bg-white/[0.03]"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {i.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-start gap-2">
                    <div className="text-sm font-semibold truncate">{i.name}</div>
                    <StatusPill status={i.enrollmentStatus} />
                  </div>
                  <div className="text-xs text-slate-400 truncate">{i.email}</div>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-slate-300 truncate">
                      {i.internshipTitle}
                      {i.domain !== "—" && <span className="text-slate-500"> · {i.domain}</span>}
                    </span>
                    <ChevronRight size={14} className="text-cyan-400 flex-shrink-0" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Desktop/tablet: table */}
      {!loading && filtered.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="hidden md:block glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {["Name", "Email", "Internship", "Domain", "Status", ""].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr
                    key={i.id}
                    onClick={() => navigate(`/dashboard/interns/${i.id}`)}
                    className="border-b border-white/[0.06] cursor-pointer hover:bg-white/[0.02] transition"
                  >
                    <td className="px-4 py-3 text-sm font-semibold whitespace-nowrap">{i.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-400">{i.email}</td>
                    <td className="px-4 py-3 text-sm">{i.internshipTitle}</td>
                    <td className="px-4 py-3 text-sm text-slate-400">{i.domain}</td>
                    <td className="px-4 py-3"><StatusPill status={i.enrollmentStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/interns/${i.id}`); }}
                        className="inline-flex items-center gap-1 text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                      >
                        View <ChevronRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <AddInternModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdded={() => { setShowAddModal(false); fetchData(); }}
      />
    </div>
  );
}

export default Interns;