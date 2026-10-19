import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Layers, Gauge, CheckCircle2, AlarmClock, Trophy } from "lucide-react";
import AnimatedNumber from "../components/AnimatedNumber";
import RadarCompareModal from "../components/insights/RadarCompareModal";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getInterns } from "../api/internApi";
import { getTasks } from "../api/taskApi";
import { getAllReports } from "../api/reportApi";
import { getAllCertificates } from "../api/certificateApi";
import SkillHeatmap from "../components/insights/SkillHeatmap";
import { getFeedback } from "../api/feedbackApi";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06 } }),
};

const TASK_META = [
  { key: "PENDING", label: "Pending", color: "#64748B" },
  { key: "IN_PROGRESS", label: "In progress", color: "#22D3EE" },
  { key: "SUBMITTED", label: "Submitted", color: "#FFBA0A" },
  { key: "COMPLETED", label: "Completed", color: "#34D399" },
];

const podiumStyle = {
  1: { height: 140, grad: "from-amber-400 to-yellow-600", label: "1st" },
  2: { height: 104, grad: "from-slate-300 to-slate-500", label: "2nd" },
  3: { height: 80, grad: "from-orange-400 to-amber-700", label: "3rd" },
};

function Kpi({ icon: Icon, label, value, suffix = "", grad, index }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      custom={index}
      className="glass-card p-4"
    >
      <div
        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center mb-3`}
      >
        <Icon size={16} className="text-white" />
      </div>
      <div className="text-2xl font-bold">
        {value === null ? (
          "—"
        ) : (
          <>
            <AnimatedNumber value={value} />
            {suffix}
          </>
        )}
      </div>
      <div className="text-xs text-slate-400 mt-0.5">{label}</div>
    </motion.div>
  );
}

function Card({ index, className = "", children }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      custom={index}
      className={`glass-card p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function Insights() {
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [insRes, internsRes, tasksRes, reportsRes, certsRes] =
        await Promise.all([
          getInternships(),
          getInterns(),
          getTasks(),
          getAllReports().catch(() => ({ data: [] })),
          getAllCertificates().catch(() => ({ data: [] })),
        ]);
      const enrollmentResults = await Promise.all(
        insRes.data.map((i) =>
          getInternshipEnrollments(i.id).catch(() => ({ data: [] })),
        ),
      );

      const internMap = {};
      internsRes.data.forEach((i) => {
        internMap[i.id] = i;
      });

      const enrollments = [];
      const enrollmentMap = {};
      insRes.data.forEach((ins, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          const rec = {
            ...en,
            internshipId: ins.id,
            internshipTitle: ins.title,
            internName:
              internMap[en.internId]?.name || `Intern #${en.internId}`,
          };
          enrollments.push(rec);
          enrollmentMap[en.id] = rec;
        });
      });

      const completed = enrollments.filter(
        (e) => e.status === "COMPLETED" || e.status === "CERTIFICATE_ISSUED",
      );
      const feedbackResults = await Promise.all(
        completed.map((e) =>
          getFeedback(e.id)
            .then((r) => r.data)
            .catch(() => null),
        ),
      );
      const feedbackRows = completed
        .map((e, i) => ({
          enrollmentId: e.id,
          internName: e.internName,
          internshipTitle: e.internshipTitle,
          feedback: feedbackResults[i],
        }))
        .filter((r) => r.feedback);

      setRaw({
        tasks: tasksRes.data,
        reports: reportsRes.data,
        certs: certsRes.data,
        enrollments,
        enrollmentMap,
        feedbackRows,
      });
    } catch {
      setError("Failed to load insights.");
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    if (!raw) return null;
    const { tasks, reports, certs, enrollments, enrollmentMap } = raw;
    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

    const enrolled = enrollments.length;
    const completed = enrollments.filter(
      (e) => e.status === "COMPLETED" || e.status === "CERTIFICATE_ISSUED",
    ).length;
    const terminated = enrollments.filter(
      (e) => e.status === "TERMINATED",
    ).length;

    const pipeline = [
      {
        label: "Enrolled",
        value: enrolled,
        grad: "from-violet-500 to-purple-600",
      },
      {
        label: "Completed",
        value: completed,
        grad: "from-cyan-500 to-blue-600",
      },
      {
        label: "Report generated",
        value: reports.length,
        grad: "from-amber-500 to-orange-600",
      },
      {
        label: "Certificate issued",
        value: certs.length,
        grad: "from-emerald-500 to-teal-600",
      },
    ];

    const taskData = TASK_META.map((m) => ({
      ...m,
      name: m.label,
      value: tasks.filter((t) => t.status === m.key).length,
    })).filter((d) => d.value > 0);

    const overdue = tasks
      .filter((t) => t.status !== "COMPLETED" && t.dueDate && t.dueDate < today)
      .map((t) => ({
        ...t,
        internName:
          enrollmentMap[t.enrollmentId]?.internName ||
          `Enrollment #${t.enrollmentId}`,
        daysOverdue: Math.floor(
          (new Date(today) - new Date(t.dueDate)) / 86400000,
        ),
      }))
      .sort((a, b) => b.daysOverdue - a.daysOverdue);

    const byInternship = {};
    reports.forEach((r) => {
      const en = enrollmentMap[r.enrollmentId];
      if (!en) return;
      if (!byInternship[en.internshipId]) {
        byInternship[en.internshipId] = {
          title: en.internshipTitle,
          scores: [],
        };
      }
      byInternship[en.internshipId].scores.push(r.readinessScore);
    });
    const internshipScores = Object.values(byInternship)
      .map((x) => ({
        title: x.title,
        count: x.scores.length,
        avg: Math.round(x.scores.reduce((s, v) => s + v, 0) / x.scores.length),
      }))
      .sort((a, b) => b.avg - a.avg);

    const ranked = reports
      .map((r) => ({
        ...r,
        internName:
          enrollmentMap[r.enrollmentId]?.internName ||
          `Enrollment #${r.enrollmentId}`,
        internshipTitle: enrollmentMap[r.enrollmentId]?.internshipTitle || "—",
      }))
      .sort((a, b) => b.readinessScore - a.readinessScore);

    const avgReadiness = reports.length
      ? Math.round(
          reports.reduce((s, r) => s + r.readinessScore, 0) / reports.length,
        )
      : null;
    const completionRate = enrolled
      ? Math.round((completed / enrolled) * 100)
      : null;

    return {
      enrolled,
      terminated,
      pipeline,
      taskData,
      overdue,
      internshipScores,
      ranked,
      avgReadiness,
      completionRate,
      totalTasks: tasks.length,
    };
  }, [raw]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (error) return <p className="text-red-400 text-sm">{error}</p>;
  if (!stats) return null;

  const top = stats.ranked.slice(0, 3);
  const podiumOrder = [top[1], top[0], top[2]].filter(Boolean);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-xl sm:text-2xl font-bold">Insights</h1>
        <p className="text-sm text-slate-400 mt-1">
          Computed live from your enrollments, tasks, reports and certificates.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Kpi
          icon={Layers}
          label="Enrollments"
          value={stats.enrolled}
          grad="from-violet-500 to-purple-600"
          index={0}
        />
        <Kpi
          icon={CheckCircle2}
          label="Completion rate"
          value={stats.completionRate}
          suffix="%"
          grad="from-cyan-500 to-blue-600"
          index={1}
        />
        <Kpi
          icon={Gauge}
          label="Avg readiness score"
          value={stats.avgReadiness}
          grad="from-emerald-500 to-teal-600"
          index={2}
        />
        <Kpi
          icon={AlarmClock}
          label="Overdue tasks"
          value={stats.overdue.length}
          grad="from-red-500 to-rose-600"
          index={3}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        {/* Pipeline */}
        <Card index={4} className="lg:col-span-2">
          <h2 className="text-base font-semibold mb-4">Lifecycle pipeline</h2>
          {stats.enrolled === 0 ? (
            <p className="text-sm text-slate-400">No enrollments yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {stats.pipeline.map((s, i) => {
                const pct = Math.round((s.value / stats.enrolled) * 100);
                return (
                  <div key={s.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span>{s.label}</span>
                      <span className="text-slate-400">
                        {s.value}
                        {i > 0 ? ` · ${pct}% of enrolled` : ""}
                      </span>
                    </div>
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full bg-gradient-to-r ${s.grad}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{
                          duration: 0.9,
                          delay: 0.2 + i * 0.12,
                          ease: "easeOut",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              <p className="text-xs text-slate-500">
                Reports and certificates are independent steps, so each bar is
                measured against total enrollments.
                {stats.terminated > 0
                  ? ` ${stats.terminated} enrollment(s) terminated.`
                  : ""}
              </p>
            </div>
          )}
        </Card>

        {/* Task donut */}
        <Card index={5}>
          <h2 className="text-base font-semibold mb-2">Tasks by status</h2>
          {stats.totalTasks === 0 ? (
            <p className="text-sm text-slate-400">No tasks yet.</p>
          ) : (
            <>
              <div className="relative h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.taskData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {stats.taskData.map((d) => (
                        <Cell key={d.key} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#191E29",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      itemStyle={{ color: "#F2F4F8" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-2xl font-bold">{stats.totalTasks}</div>
                  <div className="text-[10px] text-slate-500">tasks</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3">
                {stats.taskData.map((d) => (
                  <div
                    key={d.key}
                    className="flex items-center gap-2 text-xs text-slate-300"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: d.color }}
                    />
                    {d.label} <span className="text-slate-500">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        {/* Avg readiness per internship */}
        <Card index={6}>
          <h2 className="text-base font-semibold mb-4">
            Average readiness by internship
          </h2>
          {stats.internshipScores.length === 0 ? (
            <p className="text-sm text-slate-400">No reports generated yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {stats.internshipScores.map((x, i) => (
                <div key={`${x.title}-${i}`}>
                  <div className="flex justify-between text-sm mb-1.5 gap-2">
                    <span className="truncate">{x.title}</span>
                    <span className="text-slate-400 shrink-0">
                      {x.avg}/100 · {x.count} report{x.count !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${x.avg}%` }}
                      transition={{
                        duration: 0.9,
                        delay: 0.2 + i * 0.1,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Overdue */}
        <Card index={7}>
          <h2 className="text-base font-semibold mb-3">Overdue tasks</h2>
          {stats.overdue.length === 0 ? (
            <p className="text-sm text-emerald-400">Nothing overdue 🎉</p>
          ) : (
            <>
              {stats.overdue.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-white/[0.06] last:border-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {t.title}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {t.internName}
                    </div>
                  </div>
                  <span className="pill bg-red-500/10 text-red-400 shrink-0">
                    {t.daysOverdue}d overdue
                  </span>
                </div>
              ))}
              {stats.overdue.length > 5 && (
                <p className="text-xs text-slate-500 mt-2">
                  +{stats.overdue.length - 5} more
                </p>
              )}
            </>
          )}
        </Card>
      </div>

      {/* Podium */}
      <Card index={8}>
        <div className="flex items-center gap-2 mb-2">
          <Trophy size={16} className="text-amber-400" />
          <h2 className="text-base font-semibold">Top performers</h2>
        </div>
        {top.length === 0 ? (
          <p className="text-sm text-slate-400">
            Generate reports to see the leaderboard.
          </p>
        ) : (
          <>
            <div className="flex items-end justify-center gap-3 sm:gap-6 pt-4">
              {podiumOrder.map((r) => {
                const rank = top.indexOf(r) + 1;
                const p = podiumStyle[rank];
                return (
                  <motion.button
                    key={r.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: rank === 1 ? 0.5 : rank === 2 ? 0.35 : 0.2,
                    }}
                    onClick={() =>
                      setSelected({
                        enrollmentId: r.enrollmentId,
                        internName: r.internName,
                      })
                    }
                    className="flex flex-col items-center w-24 sm:w-32 group"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center font-bold mb-2 group-hover:scale-110 transition">
                      {r.internName?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold truncate w-full text-center">
                      {r.internName}
                    </div>
                    <div className="text-xs text-slate-400 mb-2 truncate w-full text-center">
                      {r.internshipTitle}
                    </div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: p.height }}
                      transition={{
                        duration: 0.8,
                        delay: 0.3,
                        ease: "easeOut",
                      }}
                      className={`w-full rounded-t-xl bg-gradient-to-b ${p.grad} flex flex-col items-center pt-2 overflow-hidden`}
                    >
                      <div className="text-[10px] font-bold text-black/70">
                        {p.label}
                      </div>
                      <div className="text-xl font-bold text-black/80">
                        <AnimatedNumber value={r.readinessScore} />
                      </div>
                    </motion.div>
                  </motion.button>
                );
              })}
            </div>
            <p className="text-center text-xs text-slate-500 mt-4">
              Click a performer to see their skill radar and compare with
              another intern.
            </p>
          </>
        )}
      </Card>

      <Card index={9} className="mt-4">
        <SkillHeatmap
          rows={raw.feedbackRows}
          onSelect={(row) =>
            setSelected({
              enrollmentId: row.enrollmentId,
              internName: row.internName,
            })
          }
        />
      </Card>

      <RadarCompareModal
        primary={selected}
        candidates={raw.feedbackRows}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

export default Insights;
