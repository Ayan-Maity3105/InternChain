import { useState } from "react";
import { X } from "lucide-react";
import { reviewTask } from "../api/taskApi";

function TaskReviewModal({ task, onClose, onReviewed }) {
  const [rating, setRating] = useState(5);
  const [reviewNote, setReviewNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!task) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await reviewTask(task.id, { rating: Number(rating), reviewNote });
      onReviewed();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review.");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-card bg-bg1 w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold">Review: {task.title}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
        </div>
        <p className="text-sm text-slate-400 mb-5">
          Submitted by <strong className="text-slate-200">{task.internName}</strong> for {task.internshipTitle}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Rating (1–5)</label>
            <select value={rating} onChange={(e) => setRating(e.target.value)}
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Review Note</label>
            <textarea rows={3} value={reviewNote} onChange={(e) => setReviewNote(e.target.value)}
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50 resize-none" />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
              {loading ? "Submitting..." : "Mark Completed"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskReviewModal;