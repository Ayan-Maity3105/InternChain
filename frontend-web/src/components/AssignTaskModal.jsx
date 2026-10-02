import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { createTask } from "../api/taskApi";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getIntern } from "../api/internApi";

function AssignTaskModal({ show, onClose, onAssigned }) {
  const [internships, setInternships] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [formData, setFormData] = useState({
    internshipId: "",
    enrollmentId: "",
    title: "",
    description: "",
    dueDate: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);

  useEffect(() => {
    if (show)
      getInternships()
        .then((res) => setInternships(res.data))
        .catch(() => setInternships([]));
  }, [show]);

  if (!show) return null;

  const handleInternshipChange = async (e) => {
    const internshipId = e.target.value;
    setFormData({ ...formData, internshipId, enrollmentId: "" });
    if (!internshipId) {
      setEnrollments([]);
      return;
    }
    setLoadingEnrollments(true);
    try {
      const res = await getInternshipEnrollments(internshipId);
      const ongoing = res.data.filter((en) => en.status === "ONGOING");
      const internResults = await Promise.all(
        ongoing.map((en) =>
          getIntern(en.internId).catch(() => ({
            data: { name: `Intern #${en.internId}` },
          })),
        ),
      );
      setEnrollments(
        ongoing.map((en, idx) => ({
          ...en,
          internName: internResults[idx].data.name,
        })),
      );
    } catch {
      setEnrollments([]);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleClose = () => {
    setFormData({
      internshipId: "",
      enrollmentId: "",
      title: "",
      description: "",
      dueDate: "",
    });
    setEnrollments([]);
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createTask({
        enrollmentId: formData.enrollmentId,
        title: formData.title,
        description: formData.description,
        dueDate: formData.dueDate,
      });
      handleClose();
      onAssigned();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign task.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative glass-card bg-bg1 w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Assign Task</h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-white/5"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Internship
            </label>
            <select
              name="internshipId"
              value={formData.internshipId}
              onChange={handleInternshipChange}
              required
              className={inputClass}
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

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Intern</label>
            <select
              name="enrollmentId"
              value={formData.enrollmentId}
              onChange={handleChange}
              required
              disabled={!formData.internshipId || loadingEnrollments}
              className={inputClass}
            >
              <option value="">
                {loadingEnrollments ? "Loading..." : "Select intern"}
              </option>
              {enrollments.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.internName}
                </option>
              ))}
            </select>
            {formData.internshipId &&
              !loadingEnrollments &&
              enrollments.length === 0 && (
                <p className="text-xs text-slate-500 mt-1">
                  No ongoing enrollments under this internship.
                </p>
              )}
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className={inputClass + " resize-none"}
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Due Date
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              className={inputClass}
            />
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
              {loading ? "Assigning..." : "Assign Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignTaskModal;
