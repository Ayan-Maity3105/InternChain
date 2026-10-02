import { useState } from "react";
import { X } from "lucide-react";
import { createIntern } from "../api/internApi";

function AddInternModal({ show, onClose, onAdded }) {
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!show) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleClose = () => {
    setFormData({ name: "", email: "" });
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createIntern(formData);
      handleClose();
      onAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add intern.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
      <div className="relative glass-card bg-bg1 w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Add Intern</h2>
          <button onClick={handleClose} className="p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Name</label>
            <input name="name" value={formData.name} onChange={handleChange} required
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50" />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={handleClose}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
              {loading ? "Adding..." : "Add Intern"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddInternModal;