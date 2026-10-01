import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getInterns } from "../api/internApi";
import { updateEnrollmentStatus, createEnrollment } from "../api/enrollmentApi";
import { generateReport } from "../api/reportApi";
import { issueCertificate } from "../api/certificateApi";

const statusPill = {
  ONGOING: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-cyan-500/10 text-cyan-400",
  CERTIFICATE_ISSUED: "bg-emerald-500/10 text-emerald-400",
  TERMINATED: "bg-red-500/10 text-red-400",
};

function AddEnrollmentModal({ show, onClose, internships, interns, onAdded }) {
  const [formData, setFormData] = useState({ internId: "", internshipId: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleClose = () => {
    setFormData({ internId: "", internshipId: "" });
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createEnrollment(formData);
      handleClose();
      onAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add enrollment.");
    } finally {
      setLoading(false);
    }
  };

  const selectClass =
    "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative glass-card bg-bg1 w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Add Enrollment</h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-white/5"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Intern</label>
            <select
              value={formData.internId}
              onChange={(e) =>
                setFormData({ ...formData, internId: e.target.value })
              }
              required
              className={selectClass}
            >
              <option value="">Select intern</option>
              {interns.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Internship
            </label>
            <select
              value={formData.internshipId}
              onChange={(e) =>
                setFormData({ ...formData, internshipId: e.target.value })
              }
              required
              className={selectClass}
            >
              <option value="">Select internship</option>
              {internships
                .filter((i) => i.status === "ACTIVE")
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title}
                  </option>
                ))}
            </select>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Enrollment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Enrollments() {
  const [internships, setInternships] = useState([]);
  const [allInterns, setAllInterns] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState("");
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getInternships()
      .then((res) => setInternships(res.data))
      .catch(() => setInternships([]));
    getInterns()
      .then((res) => setAllInterns(res.data))
      .catch(() => setAllInterns([]));
  }, []);

  const handleInternshipChange = async (e) => {
    const internshipId = e.target.value;
    setSelectedInternship(internshipId);
    setError("");
    if (!internshipId) {
      setEnrollments([]);
      return;
    }
    setLoading(true);
    try {
      const res = await getInternshipEnrollments(internshipId);
      setEnrollments(res.data);
    } catch (err) {
      setError("Failed to load enrollments.");
    } finally {
      setLoading(false);
    }
  };

  const refreshCurrent = async () => {
    if (!selectedInternship) return;
    const res = await getInternshipEnrollments(selectedInternship);
    setEnrollments(res.data);
  };

  const handleMarkCompleted = async (id) => {
    setActionError("");
    try {
      await updateEnrollmentStatus(id, "COMPLETED");
      setEnrollments(
        enrollments.map((e) =>
          e.id === id ? { ...e, status: "COMPLETED" } : e,
        ),
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to update enrollment status.",
      );
    }
  };

  const handleGenerateReport = async (id) => {
    setActionError("");
    try {
      await generateReport(id);
      alert("Report generated successfully! Check the Reports page.");
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Failed to generate report. Feedback must be submitted first.",
      );
    }
  };

  const handleIssueCertificate = async (id) => {
    setActionError("");
    try {
      await issueCertificate(id);
      setEnrollments(
        enrollments.map((e) =>
          e.id === id ? { ...e, status: "CERTIFICATE_ISSUED" } : e,
        ),
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to issue certificate.",
      );
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold">Enrollments</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage intern enrollments and their lifecycle.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition whitespace-nowrap"
        >
          <Plus size={16} /> Add Enrollment
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 mb-5 max-w-sm"
      >
        <label className="text-xs text-slate-400 mb-1 block">Internship</label>
        <select
          value={selectedInternship}
          onChange={handleInternshipChange}
          className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
        >
          <option value="">Select internship</option>
          {internships.map((i) => (
            <option key={i.id} value={i.id}>
              {i.title}
            </option>
          ))}
        </select>
      </motion.div>

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
      {actionError && (
        <p className="text-red-400 text-sm mb-3">{actionError}</p>
      )}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && selectedInternship && enrollments.length === 0 && (
        <p className="text-slate-400 text-sm">
          No enrollments under this internship.
        </p>
      )}

      {!loading && enrollments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {[
                    "Enrollment ID",
                    "Intern ID",
                    "Status",
                    "Enrolled At",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enrollments.map((e) => (
                  <tr key={e.id} className="border-b border-white/[0.06]">
                    <td className="px-4 py-3 text-sm font-semibold">#{e.id}</td>
                    <td className="px-4 py-3 text-sm">#{e.internId}</td>
                    <td className="px-4 py-3">
                      <span className={`pill ${statusPill[e.status]}`}>
                        {e.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {e.enrolledAt?.split("T")[0]}
                    </td>
                    <td className="px-4 py-3">
                      {e.status === "ONGOING" && (
                        <button
                          onClick={() => handleMarkCompleted(e.id)}
                          className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                        >
                          Mark Completed
                        </button>
                      )}
                      {e.status === "COMPLETED" && (
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => navigate("/dashboard/feedback")}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
                          >
                            Give Feedback
                          </button>
                          <button
                            onClick={() => handleGenerateReport(e.id)}
                            className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                          >
                            Generate Report
                          </button>
                          <button
                            onClick={() => handleIssueCertificate(e.id)}
                            className="text-xs font-medium border border-cyan-400/40 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 transition"
                          >
                            Issue Certificate
                          </button>
                        </div>
                      )}
                      {e.status === "CERTIFICATE_ISSUED" && (
                        <button
                          onClick={() => navigate("/dashboard/certificates")}
                          className="text-xs font-medium border border-emerald-400/40 text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition"
                        >
                          View Certificate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <AddEnrollmentModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        internships={internships}
        interns={allInterns}
        onAdded={refreshCurrent}
      />
    </div>
  );
}

export default Enrollments;
