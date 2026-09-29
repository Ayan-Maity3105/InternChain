import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, MessageSquarePlus } from "lucide-react";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getIntern } from "../api/internApi";
import { getFeedback } from "../api/feedbackApi";
import GiveFeedbackModal from "../components/GiveFeedbackModal";

function Feedback() {
  const [internships, setInternships] = useState([]);
  const [readyList, setReadyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [activeEnrollment, setActiveEnrollment] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError("");
    try {
      const internshipsRes = await getInternships();
      setInternships(internshipsRes.data);

      const enrollmentResults = await Promise.all(
        internshipsRes.data.map((i) => getInternshipEnrollments(i.id).catch(() => ({ data: [] })))
      );

      const completed = [];
      internshipsRes.data.forEach((internship, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          if (en.status === "COMPLETED" || en.status === "CERTIFICATE_ISSUED") {
            completed.push({ ...en, internshipTitle: internship.title, internshipId: internship.id, domain: internship.domain });
          }
        });
      });

      // filter out ones that already have feedback
      const feedbackChecks = await Promise.all(
        completed.map((en) => getFeedback(en.id).then(() => true).catch(() => false))
      );
      const withoutFeedback = completed.filter((_, idx) => !feedbackChecks[idx]);

      const internResults = await Promise.all(
        withoutFeedback.map((en) => getIntern(en.internId).catch(() => ({ data: { name: `Intern #${en.internId}` } })))
      );
      setReadyList(withoutFeedback.map((en, idx) => ({ ...en, internName: internResults[idx].data.name })));
    } catch (err) {
      setError("Failed to load enrollments.");
    } finally { setLoading(false); }
  };

  const filtered = useMemo(() => {
    return readyList.filter((r) => {
      const matchesSearch = r.internName?.toLowerCase().includes(search.toLowerCase());
      const matchesInternship = internshipFilter === "ALL" || String(r.internshipId) === internshipFilter;
      return matchesSearch && matchesInternship;
    });
  }, [readyList, search, internshipFilter]);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Feedback</h1>
          <p className="text-sm text-slate-400 mt-1">Enrollments ready to receive mentor feedback.</p>
        </div>

        <button
          onClick={() => navigate("/dashboard/feedback/all")}
          className="inline-flex items-center gap-2 text-sm font-medium border border-cyan-400/40 text-cyan-400 px-4 py-2.5 rounded-xl hover:bg-cyan-500/10 transition whitespace-nowrap"
        >
          View All Feedback <ArrowRight size={15} />
        </button>
      </motion.div>

      <div className="flex flex-wrap gap-2 mb-5">
        <div className="relative w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search intern"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
        <select
          value={internshipFilter}
          onChange={(e) => setInternshipFilter(e.target.value)}
          className="bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
        >
          <option value="ALL">All internships</option>
          {internships.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
        </select>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">
          {readyList.length === 0 ? "No completed enrollments awaiting feedback." : "No matches found."}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {filtered.map((r, idx) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="glass-card p-4 flex items-center gap-4 flex-wrap"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {r.internName?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-[140px] flex-1">
              <div className="text-sm font-semibold">{r.internName}</div>
              <div className="text-xs text-slate-400">{r.internshipTitle} · {r.domain}</div>
            </div>
            <span className="pill bg-cyan-500/10 text-cyan-400">{r.status.replace("_", " ")}</span>
            <button
              onClick={() => setActiveEnrollment(r)}
              className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
            >
              <MessageSquarePlus size={15} /> Give Feedback
            </button>
          </motion.div>
        ))}
      </div>

      <GiveFeedbackModal
        enrollment={activeEnrollment}
        onClose={() => setActiveEnrollment(null)}
        onSubmitted={() => { setActiveEnrollment(null); fetchData(); }}
      />
    </div>
  );
}

export default Feedback;