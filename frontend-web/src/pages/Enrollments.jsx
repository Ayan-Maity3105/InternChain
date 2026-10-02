import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, ChevronDown, Search } from "lucide-react";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getInterns, getIntern } from "../api/internApi";
import { updateEnrollmentStatus, createEnrollment } from "../api/enrollmentApi";
import { generateReport } from "../api/reportApi";
import { issueCertificate } from "../api/certificateApi";

const statusPill = {
  ONGOING: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-cyan-500/10 text-cyan-400",
  CERTIFICATE_ISSUED: "bg-emerald-500/10 text-emerald-400",
  TERMINATED: "bg-red-500/10 text-red-400",
};

const accents = [
  { bar: "from-violet-500 to-purple-600", glow: "rgba(168,85,247,0.15)", text: "text-violet-400", chip: "bg-violet-500/10" },
  { bar: "from-cyan-500 to-blue-600", glow: "rgba(34,211,238,0.15)", text: "text-cyan-400", chip: "bg-cyan-500/10" },
  { bar: "from-emerald-500 to-teal-600", glow: "rgba(16,185,129,0.15)", text: "text-emerald-400", chip: "bg-emerald-500/10" },
  { bar: "from-amber-500 to-orange-600", glow: "rgba(245,158,11,0.15)", text: "text-amber-400", chip: "bg-amber-500/10" },
  { bar: "from-pink-500 to-rose-600", glow: "rgba(244,63,94,0.15)", text: "text-pink-400", chip: "bg-pink-500/10" },
];

function AddEnrollmentModal({ show, onClose, internships, interns, onAdded }) {
  const [formData, setFormData] = useState({ internId: "", internshipId: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleClose = () => { setFormData({ internId: "", internshipId: "" }); setError(""); onClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await createEnrollment(formData);
      handleClose();
      onAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add enrollment.");
    } finally { setLoading(false); }
  };

  const selectClass = "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
      <div className="relative glass-card bg-bg1 w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Add Enrollment</h2>
          <button onClick={handleClose} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Intern</label>
            <select value={formData.internId} onChange={(e) => setFormData({ ...formData, internId: e.target.value })} required className={selectClass}>
              <option value="">Select intern</option>
              {interns.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.email})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Internship</label>
            <select value={formData.internshipId} onChange={(e) => setFormData({ ...formData, internshipId: e.target.value })} required className={selectClass}>
              <option value="">Select internship</option>
              {internships.filter((i) => i.status === "ACTIVE").map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={handleClose} className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
              {loading ? "Adding..." : "Add Enrollment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InternshipSection({ internship, accent, forceOpen, count, searchQuery, setActionError, navigate, onCountLoaded }) {
  const [open, setOpen] = useState(false);
  const [enrollments, setEnrollments] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const res = await getInternshipEnrollments(internship.id);
      const internResults = await Promise.all(
        res.data.map((e) => getIntern(e.internId).catch(() => ({ data: { name: `Intern #${e.internId}` } })))
      );
      const enriched = res.data.map((e, idx) => ({ ...e, internName: internResults[idx].data.name }));
      setEnrollments(enriched);
      onCountLoaded(internship.id, enriched.length);
    } catch {
      setEnrollments([]);
      onCountLoaded(internship.id, 0);
    } finally { setLoading(false); }
  };

  // expand + fetch when forceOpen becomes true (from search match), or manual toggle
  useEffect(() => {
    if (forceOpen && !open) {
      setOpen(true);
      if (enrollments === null) fetchEnrollments();
    }
    // eslint-disable-next-line
  }, [forceOpen]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && enrollments === null) fetchEnrollments();
  };

  const handleMarkCompleted = async (id) => {
    setActionError("");
    try {
      await updateEnrollmentStatus(id, "COMPLETED");
      setEnrollments(enrollments.map((e) => (e.id === id ? { ...e, status: "COMPLETED" } : e)));
    } catch (err) { setActionError(err.response?.data?.message || "Failed to update enrollment status."); }
  };
  const handleGenerateReport = async (id) => {
    setActionError("");
    try { await generateReport(id); alert("Report generated! Check the Reports page."); }
    catch (err) { setActionError(err.response?.data?.message || "Failed to generate report. Feedback must be submitted first."); }
  };
  const handleIssueCertificate = async (id) => {
    setActionError("");
    try {
      await issueCertificate(id);
      setEnrollments(enrollments.map((e) => (e.id === id ? { ...e, status: "CERTIFICATE_ISSUED" } : e)));
    } catch (err) { setActionError(err.response?.data?.message || "Failed to issue certificate."); }
  };

  const q = searchQuery.trim().toLowerCase();
  const titleMatches = internship.title.toLowerCase().includes(q);
  const filteredEnrollments = (enrollments || []).filter((e) =>
    !q || titleMatches || e.internName?.toLowerCase().includes(q)
  );

  // hide section if searching and nothing matches (title doesn't match, and either no enrollments fetched or none match)
  if (q && !titleMatches && enrollments !== null && filteredEnrollments.length === 0) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
      style={{ boxShadow: open ? `0 0 40px ${accent.glow}` : undefined }}
    >
      <div className={`h-1 bg-gradient-to-r ${accent.bar}`} />
      <button onClick={handleToggle} className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition">
        <div className="flex items-center gap-3">
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={16} className="text-slate-400" />
          </motion.div>
          <span className="font-semibold">{internship.title}</span>
          <span className={`pill ${accent.chip} ${accent.text}`}>{internship.domain}</span>
        </div>
        <span className="text-xs text-slate-500">
          {count === undefined ? <span className="inline-block w-3 h-3 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" /> : `${count} enrolled`}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5">
              {loading && (
                <div className="flex justify-center py-6">
                  <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!loading && enrollments?.length === 0 && (
                <p className="text-slate-500 text-sm py-2">No enrollments under this internship yet.</p>
              )}

              {!loading && filteredEnrollments.length > 0 && (
                <div className="flex flex-col gap-2">
                  {filteredEnrollments.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 flex-wrap bg-bg2 border border-white/[0.06] rounded-lg p-3">
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${accent.bar} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                        {e.internName?.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-sm font-medium flex-1 min-w-[100px]">{e.internName}</div>
                      <span className={`pill ${statusPill[e.status]}`}>{e.status.replace("_", " ")}</span>

                      {e.status === "ONGOING" && (
                        <button onClick={() => handleMarkCompleted(e.id)}
                          className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition">
                          Mark Completed
                        </button>
                      )}
                      {e.status === "COMPLETED" && (
                        <div className="flex gap-2 flex-wrap">
                          <button onClick={() => navigate("/dashboard/feedback")}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition">
                            Give Feedback
                          </button>
                          <button onClick={() => handleGenerateReport(e.id)}
                            className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition">
                            Generate Report
                          </button>
                          <button onClick={() => handleIssueCertificate(e.id)}
                            className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition">
                            Issue Certificate
                          </button>
                        </div>
                      )}
                      {e.status === "CERTIFICATE_ISSUED" && (
                        <button onClick={() => navigate("/dashboard/certificates")}
                          className="text-xs font-medium border border-emerald-400/40 text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition">
                          View Certificate
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Enrollments() {
  const [internships, setInternships] = useState([]);
  const [allInterns, setAllInterns] = useState([]);
  const [counts, setCounts] = useState({}); // internshipId -> count
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionError, setActionError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([getInternships(), getInterns()])
      .then(async ([insRes, internsRes]) => {
        setInternships(insRes.data);
        setAllInterns(internsRes.data);
        // fetch lightweight counts for every internship upfront
        const countResults = await Promise.all(
          insRes.data.map((i) => getInternshipEnrollments(i.id).then((r) => r.data.length).catch(() => 0))
        );
        const countsMap = {};
        insRes.data.forEach((i, idx) => { countsMap[i.id] = countResults[idx]; });
        setCounts(countsMap);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const handleCountLoaded = (internshipId, count) => {
    setCounts((prev) => ({ ...prev, [internshipId]: count }));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-start flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Enrollments</h1>
          <p className="text-sm text-slate-400 mt-1">Grouped by internship — click a section to view its enrollments.</p>
        </div>
        <button onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition whitespace-nowrap">
          <Plus size={16} /> Add Enrollment
        </button>
      </motion.div>

      <div className="relative w-72 mb-5">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          placeholder="Search intern or internship"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
        />
      </div>

      {actionError && <p className="text-red-400 text-sm mb-3">{actionError}</p>}

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && internships.length === 0 && (
        <p className="text-slate-400 text-sm">No internships created yet.</p>
      )}

      <div className="flex flex-col gap-3">
        {internships.map((internship, idx) => (
          <InternshipSection
            key={internship.id}
            internship={internship}
            accent={accents[idx % accents.length]}
            count={counts[internship.id]}
            forceOpen={!!search.trim()}
            searchQuery={search}
            setActionError={setActionError}
            navigate={navigate}
            onCountLoaded={handleCountLoaded}
          />
        ))}
      </div>

      <AddEnrollmentModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        internships={internships}
        interns={allInterns}
        onAdded={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}

export default Enrollments;