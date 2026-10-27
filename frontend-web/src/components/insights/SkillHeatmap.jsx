import { motion } from "framer-motion";

const SKILLS = [
  ["Technical", "technicalSkills", "Technical skills"],
  ["Quality", "taskQuality", "Task quality"],
  ["Comms", "communication", "Communication"],
  ["Problems", "problemSolving", "Problem solving"],
  ["Punctual", "punctuality", "Punctuality"],
  ["Teamwork", "teamCollaboration", "Team collaboration"],
  ["Learning", "learningAttitude", "Learning attitude"],
];

const GRID = "minmax(150px,1.5fr) repeat(7, minmax(52px,1fr)) minmax(60px,0.7fr)";

const tone = (score) => {
  const hue = Math.round((Math.max(0, Math.min(10, score)) / 10) * 140);
  return {
    backgroundColor: `hsla(${hue}, 70%, 45%, 0.25)`,
    color: `hsl(${hue}, 85%, 72%)`,
    borderColor: `hsla(${hue}, 70%, 55%, 0.35)`,
  };
};

export default function SkillHeatmap({ rows, onSelect }) {
  const hasRows = rows && rows.length > 0;

  const avgs = hasRows
    ? SKILLS.map(([, key]) => rows.reduce((s, r) => s + (r.feedback[key] ?? 0), 0) / rows.length)
    : [];
  const weakest = hasRows ? avgs.indexOf(Math.min(...avgs)) : -1;
  const strongest = hasRows ? avgs.indexOf(Math.max(...avgs)) : -1;

  return (
    <div>
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <h2 className="text-base font-semibold">Skill heatmap</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Mentor-feedback scores (0–10) per intern. Click a name to open their radar.
          </p>
        </div>
        {hasRows && (
          <div className="flex gap-2 flex-wrap">
            <span className="pill bg-red-500/10 text-red-400">
              Weakest: {SKILLS[weakest][2]} · {avgs[weakest].toFixed(1)}
            </span>
            <span className="pill bg-emerald-500/10 text-emerald-400">
              Strongest: {SKILLS[strongest][2]} · {avgs[strongest].toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {!hasRows ? (
        <p className="text-sm text-slate-400">No mentor feedback submitted yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              {/* header */}
              <div className="grid gap-1.5 mb-1.5" style={{ gridTemplateColumns: GRID }}>
                <div />
                {SKILLS.map(([short, , full], c) => (
                  <div
                    key={short}
                    title={full}
                    className={`text-[10px] uppercase tracking-wide text-center ${
                      c === weakest ? "text-red-400 font-bold" : "text-slate-500"
                    }`}
                  >
                    {short}
                  </div>
                ))}
                <div className="text-[10px] uppercase tracking-wide text-center text-slate-500">Avg</div>
              </div>

              {/* rows */}
              {rows.map((r, ri) => {
                const rowAvg = SKILLS.reduce((s, [, key]) => s + (r.feedback[key] ?? 0), 0) / SKILLS.length;
                return (
                  <div key={r.enrollmentId} className="grid gap-1.5 mb-1.5 items-center" style={{ gridTemplateColumns: GRID }}>
                    <button
                      onClick={() => onSelect && onSelect(r)}
                      className="text-left min-w-0 pr-2 group"
                    >
                      <div className="text-sm font-medium truncate group-hover:text-cyan-400 transition">{r.internName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{r.internshipTitle}</div>
                    </button>

                    {SKILLS.map(([short, key, full], c) => {
                      const score = r.feedback[key] ?? 0;
                      return (
                        <motion.div
                          key={key}
                          title={`${full}: ${score}/10`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: Math.min((ri * 7 + c) * 0.012, 0.6) }}
                          className="rounded-md border text-xs font-semibold py-2 text-center"
                          style={tone(score)}
                        >
                          {score}
                        </motion.div>
                      );
                    })}

                    <div className="text-sm font-bold text-center">{rowAvg.toFixed(1)}</div>
                  </div>
                );
              })}

              {/* team average */}
              <div
                className="grid gap-1.5 mt-3 pt-3 border-t border-white/[0.06] items-center"
                style={{ gridTemplateColumns: GRID }}
              >
                <div className="text-xs uppercase tracking-wide text-slate-400">Team average</div>
                {avgs.map((a, c) => (
                  <div
                    key={SKILLS[c][1]}
                    className="rounded-md border text-xs font-semibold py-2 text-center"
                    style={tone(a)}
                  >
                    {a.toFixed(1)}
                  </div>
                ))}
                <div />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4 text-[10px] text-slate-500">
            <span>Low</span>
            <div
              className="h-2 w-40 rounded-full"
              style={{ background: "linear-gradient(to right, hsl(0,70%,45%), hsl(70,70%,45%), hsl(140,70%,45%))" }}
            />
            <span>High</span>
          </div>
        </>
      )}
    </div>
  );
}