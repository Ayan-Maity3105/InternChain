import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, LayoutDashboard, Briefcase, Users, ArrowLeftRight, CheckSquare,
  Activity, MessageSquare, Sparkles, ShieldCheck, Link2, Building2, ScanLine
} from "lucide-react";
import { getInternships } from "../api/internshipApi";
import { getInterns } from "../api/internApi";
import { getTasks } from "../api/taskApi";
import { getAllCertificates } from "../api/certificateApi";

const PAGES = [
  { title: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { title: "Internships", to: "/dashboard/internships", icon: Briefcase },
  { title: "Interns", to: "/dashboard/interns", icon: Users },
  { title: "Enrollments", to: "/dashboard/enrollments", icon: ArrowLeftRight },
  { title: "Tasks", to: "/dashboard/tasks", icon: CheckSquare },
  { title: "Analytics", to: "/dashboard/insights", icon: Activity, keywords: "insights charts heatmap" },
  { title: "Feedback", to: "/dashboard/feedback", icon: MessageSquare },
  { title: "AI Reports", to: "/dashboard/reports", icon: Sparkles, keywords: "performance readiness generate" },
  { title: "Certificates", to: "/dashboard/certificates", icon: ShieldCheck, keywords: "issue" },
  { title: "Ledger", to: "/dashboard/ledger", icon: Link2, keywords: "blockchain hash verify" },
  { title: "Company profile", to: "/dashboard/profile", icon: Building2, keywords: "settings account organisation" },
  { title: "Audit log", to: "/dashboard/audit-log", icon: ScanLine, keywords: "scans verification activity security history" },
];

const rank = (text, q) => {
  const t = (text || "").toString().toLowerCase();
  if (!t) return -1;
  if (t.startsWith(q)) return 0;
  return t.includes(q) ? 1 : -1;
};

const searchItems = (items, q, getFields) =>
  items
    .map((it) => {
      const ranks = getFields(it).map((f) => rank(f, q)).filter((r) => r >= 0);
      return { it, score: ranks.length ? Math.min(...ranks) : -1 };
    })
    .filter((x) => x.score >= 0)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.it);

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setLoading(data === null);
    let cancelled = false;

    Promise.all([
      getInternships().then((r) => r.data).catch(() => []),
      getInterns().then((r) => r.data).catch(() => []),
      getTasks().then((r) => r.data).catch(() => []),
      getAllCertificates().then((r) => r.data).catch(() => []),
    ]).then(([internships, interns, tasks, certs]) => {
      if (cancelled) return;
      setData({ internships, interns, tasks, certs });
      setLoading(false);
    });

    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line
  }, [open]);

  const { groups, flat } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const d = data || { internships: [], interns: [], tasks: [], certs: [] };
    const pageItem = (p) => ({ key: `p-${p.to}`, title: p.title, subtitle: null, to: p.to, icon: p.icon });

    let raw;
    if (!q) {
      raw = [{ label: "Go to", items: PAGES.map(pageItem) }];
    } else {
      raw = [
        {
          label: "Pages",
          items: searchItems(PAGES, q, (p) => [p.title, p.keywords]).slice(0, 4).map(pageItem),
        },
        {
          label: "Internships",
          items: searchItems(d.internships, q, (i) => [i.title, i.domain]).slice(0, 5).map((i) => ({
            key: `i-${i.id}`, title: i.title, subtitle: `${i.domain} · ${i.status}`,
            to: `/dashboard/internships/${i.id}`, icon: Briefcase,
          })),
        },
        {
          label: "Interns",
          items: searchItems(d.interns, q, (i) => [i.name, i.email]).slice(0, 5).map((i) => ({
            key: `n-${i.id}`, title: i.name, subtitle: i.email,
            to: `/dashboard/interns/${i.id}`, icon: Users,
          })),
        },
        {
          label: "Tasks",
          items: searchItems(d.tasks, q, (t) => [t.title]).slice(0, 5).map((t) => ({
            key: `t-${t.id}`, title: t.title,
            subtitle: `${t.status?.replace("_", " ")}${t.dueDate ? ` · due ${t.dueDate}` : ""}`,
            to: "/dashboard/tasks", icon: CheckSquare,
          })),
        },
        {
          label: "Certificates",
          items: searchItems(d.certs, q, (c) => [c.internName, c.internshipTitle, c.domain, c.transactionHash, c.sha256Hash])
            .slice(0, 5)
            .map((c) => ({
              key: `c-${c.id}`, title: c.internName, subtitle: `Certificate · ${c.internshipTitle}`,
              to: "/dashboard/certificates/all", icon: ShieldCheck,
            })),
        },
      ];
    }

    let n = 0;
    const flatList = [];
    const grouped = raw
      .filter((g) => g.items.length)
      .map((g) => ({
        ...g,
        items: g.items.map((it) => {
          const item = { ...it, idx: n++ };
          flatList.push(item);
          return item;
        }),
      }));
    return { groups: grouped, flat: flatList };
  }, [query, data]);

  useEffect(() => {
    itemRefs.current[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (item) => {
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (flat.length ? (a + 1) % flat.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (flat.length ? (a - 1 + flat.length) % flat.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flat[active]) go(flat[active]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const q = query.trim();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ scale: 0.97, y: -8 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="relative glass-card bg-bg1 w-full max-w-xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 border-b border-white/[0.06]">
              <Search size={16} className="text-slate-500 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKeyDown}
                placeholder="Search interns, internships, tasks, certificates…"
                className="flex-1 min-w-0 bg-transparent py-4 text-sm focus:outline-none placeholder:text-slate-500"
              />
              <kbd className="hidden sm:inline text-[10px] text-slate-500 border border-white/10 rounded px-1.5 py-0.5">esc</kbd>
            </div>

            <div className="max-h-[50vh] overflow-y-auto py-2">
              {loading && q && (
                <div className="flex justify-center py-8">
                  <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!loading && q && flat.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-8">No results for “{q}”</p>
              )}

              {groups.map((g) => (
                <div key={g.label}>
                  <div className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-wide text-slate-500">{g.label}</div>
                  {g.items.map((it) => {
                    const isActive = it.idx === active;
                    const Icon = it.icon;
                    return (
                      <button
                        key={it.key}
                        ref={(el) => (itemRefs.current[it.idx] = el)}
                        onMouseEnter={() => setActive(it.idx)}
                        onClick={() => go(it)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                          isActive ? "bg-white/[0.06]" : ""
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                          <Icon size={15} className="text-cyan-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">{it.title}</div>
                          {it.subtitle && <div className="text-xs text-slate-400 truncate">{it.subtitle}</div>}
                        </div>
                        {isActive && <span className="text-xs text-slate-500 shrink-0">↵</span>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 border-t border-white/[0.06] text-[11px] text-slate-500">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}