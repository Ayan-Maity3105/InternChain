import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { getFeedback } from "../../api/feedbackApi";

const AXES = [
  ["Technical", "technicalSkills"],
  ["Quality", "taskQuality"],
  ["Communication", "communication"],
  ["Problem solving", "problemSolving"],
  ["Punctuality", "punctuality"],
  ["Teamwork", "teamCollaboration"],
  ["Learning", "learningAttitude"],
];

const avgOf = (fb) =>
  fb ? Math.round((AXES.reduce((s, [, k]) => s + (fb[k] || 0), 0) / AXES.length) * 10) / 10 : null;

export default function RadarCompareModal({ primary, candidates, onClose }) {
  const [compareId, setCompareId] = useState("");
  const [feedbackA, setFeedbackA] = useState(null);
  const [feedbackB, setFeedbackB] = useState(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);

  useEffect(() => {
    if (!primary) return;
    setCompareId("");
    setFeedbackA(null);
    setFeedbackB(null);
    setLoadingA(true);
    getFeedback(primary.enrollmentId)
      .then((res) => setFeedbackA(res.data))
      .catch(() => setFeedbackA(null))
      .finally(() => setLoadingA(false));
  }, [primary]);

  useEffect(() => {
    if (!compareId) {
      setFeedbackB(null);
      return;
    }
    setLoadingB(true);
    getFeedback(compareId)
      .then((res) => setFeedbackB(res.data))
      .catch(() => setFeedbackB(null))
      .finally(() => setLoadingB(false));
  }, [compareId]);

  if (!primary) return null;

  const compareTarget = candidates.find((c) => String(c.enrollmentId) === String(compareId));
  const data = AXES.map(([axis, key]) => ({
    axis,
    a: feedbackA?.[key] ?? 0,
    b: feedbackB?.[key] ?? 0,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative glass-card bg-bg1 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-lg font-bold">Skill radar</h2>
            <p className="text-xs text-slate-400">Scores from mentor feedback (0–10)</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className="pill bg-violet-500/10 text-violet-400">
            {primary.internName}
            {feedbackA ? ` · avg ${avgOf(feedbackA)}` : ""}
          </span>
          {compareTarget && feedbackB && (
            <span className="pill bg-cyan-500/10 text-cyan-400">
              {compareTarget.internName} · avg {avgOf(feedbackB)}
            </span>
          )}
        </div>

        {loadingA ? (
          <div className="flex justify-center py-16">
            <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !feedbackA ? (
          <p className="text-sm text-slate-400 py-10 text-center">No feedback on file for this enrollment.</p>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: "#8B93A7", fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 10]} tick={false} axisLine={false} />
                <Radar name={primary.internName} dataKey="a" stroke="#A855F7" fill="#A855F7" fillOpacity={0.35} />
                {feedbackB && (
                  <Radar
                    name={compareTarget?.internName}
                    dataKey="b"
                    stroke="#22D3EE"
                    fill="#22D3EE"
                    fillOpacity={0.25}
                  />
                )}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="mt-4">
          <label className="text-xs text-slate-400 mb-1 block">Compare with</label>
          <select
            value={compareId}
            onChange={(e) => setCompareId(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          >
            <option value="">No comparison</option>
            {candidates
              .filter((c) => c.enrollmentId !== primary.enrollmentId)
              .map((c) => (
                <option key={c.enrollmentId} value={c.enrollmentId}>
                  {c.internName} — {c.internshipTitle}
                </option>
              ))}
          </select>
          {loadingB && <p className="text-xs text-slate-500 mt-1">Loading comparison…</p>}
        </div>
      </motion.div>
    </div>
  );
}