import { useState } from "react";
import { X } from "lucide-react";
import { createInternship } from "../api/internshipApi";

function CreateInternshipModal({ show, onClose, onCreated }) {
  const [formData, setFormData] = useState({ title: "", domain: "", startDate: "", endDate: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleClose = () => {
    setFormData({ title: "", domain: "", startDate: "", endDate: "", description: "" });
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createInternship(formData);
      handleClose();
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create internship.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
      <div className="relative glass-card bg-bg1 w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Create Internship</h2>
          <button onClick={handleClose} className="p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Title</label>
            <input name="title" value={formData.title} onChange={handleChange} required
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Domain</label>
            <input name="domain" placeholder="e.g. Web Development" value={formData.domain} onChange={handleChange} required
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Start Date</label>
              <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required
                className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">End Date</label>
              <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} required
                className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Description</label>
            <textarea name="description" rows={3} value={formData.description} onChange={handleChange}
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50 resize-none" />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={handleClose}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
              {loading ? "Creating..." : "Create Internship"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateInternshipModal;