import { useState } from "react";
import { X } from "lucide-react";
import { submitFeedback } from "../api/feedbackApi";

const scoreFields = [
  { name: "technicalSkills", label: "Technical Skills" },
  { name: "taskQuality", label: "Task Quality" },
  { name: "communication", label: "Communication" },
  { name: "problemSolving", label: "Problem Solving" },
  { name: "punctuality", label: "Punctuality" },
  { name: "teamCollaboration", label: "Team Collaboration" },
  { name: "learningAttitude", label: "Learning Attitude" },
];

function GiveFeedbackModal({ enrollment, onClose, onSubmitted }) {
  const [formData, setFormData] = useState({
    technicalSkills: 5, taskQuality: 5, communication: 5, problemSolving: 5,
    punctuality: 5, teamCollaboration: 5, learningAttitude: 5,
    overallComment: "", mentorName: "", mentorEmail: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!enrollment) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = { ...formData };
      scoreFields.forEach((f) => { payload[f.name] = Number(payload[f.name]); });
      await submitFeedback(enrollment.id, payload);
      onSubmitted();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback.");
    } finally { setLoading(false); }
  };

  const inputClass = "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-card bg-bg1 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg font-bold">Give Feedback: {enrollment.internName}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5"><X size={18} /></button>
        </div>
        <p className="text-sm text-slate-400 mb-5">{enrollment.internshipTitle}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            {scoreFields.map((f) => (
              <div key={f.name}>
                <label className="text-xs text-slate-400 mb-1 block">{f.label} (0–10)</label>
                <input type="number" min={0} max={10} name={f.name} value={formData[f.name]} onChange={handleChange} required className={inputClass} />
              </div>
            ))}
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Overall Comment</label>
            <textarea rows={3} name="overallComment" value={formData.overallComment} onChange={handleChange} className={inputClass + " resize-none"} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Mentor Name</label>
              <input name="mentorName" value={formData.mentorName} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Mentor Email</label>
              <input type="email" name="mentorEmail" value={formData.mentorEmail} onChange={handleChange} required className={inputClass} />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50">
              {loading ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GiveFeedbackModal;