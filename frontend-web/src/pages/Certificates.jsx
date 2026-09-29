import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, ShieldCheck } from "lucide-react";
import { getInternships, getInternshipEnrollments } from "../api/internshipApi";
import { getIntern } from "../api/internApi";
import { getAllCertificates, issueCertificate } from "../api/certificateApi";

function Certificates() {
  const [readyList, setReadyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [issuingId, setIssuingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [internshipsRes, certsRes] = await Promise.all([
        getInternships(),
        getAllCertificates(),
      ]);
      const issuedEnrollmentIds = new Set(
        certsRes.data.map((c) => c.enrollmentId),
      );

      const enrollmentResults = await Promise.all(
        internshipsRes.data.map((i) =>
          getInternshipEnrollments(i.id).catch(() => ({ data: [] })),
        ),
      );

      const completedNotIssued = [];
      internshipsRes.data.forEach((internship, idx) => {
        enrollmentResults[idx].data.forEach((en) => {
          if (en.status === "COMPLETED" && !issuedEnrollmentIds.has(en.id)) {
            completedNotIssued.push({
              ...en,
              internshipTitle: internship.title,
              domain: internship.domain,
            });
          }
        });
      });

      const internResults = await Promise.all(
        completedNotIssued.map((en) =>
          getIntern(en.internId).catch(() => ({
            data: { name: `Intern #${en.internId}` },
          })),
        ),
      );
      setReadyList(
        completedNotIssued.map((en, idx) => ({
          ...en,
          internName: internResults[idx].data.name,
        })),
      );
    } catch (err) {
      setError("Failed to load certificate-ready enrollments.");
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async (enrollmentId) => {
    setIssuingId(enrollmentId);
    setError("");
    try {
      await issueCertificate(enrollmentId);
      setReadyList(readyList.filter((r) => r.id !== enrollmentId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to issue certificate.");
    } finally {
      setIssuingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return readyList;
    return readyList.filter(
      (r) =>
        r.internName?.toLowerCase().includes(q) ||
        r.internshipTitle?.toLowerCase().includes(q),
    );
  }, [readyList, search]);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center flex-wrap gap-3 mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold">Certificates</h1>
          <p className="text-sm text-slate-400 mt-1">
            Enrollments ready to have their certificate issued.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              placeholder="Search intern or internship"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
            />
          </div>

          <button
            onClick={() => navigate("/dashboard/certificates/all")}
            className="inline-flex items-center gap-2 text-sm font-medium border border-cyan-400/40 text-cyan-400 px-4 py-2.5 rounded-xl hover:bg-cyan-500/10 transition whitespace-nowrap"
          >
            View All Certificates <ArrowRight size={15} />
          </button>
        </div>
      </motion.div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">
          {readyList.length === 0
            ? "No enrollments are ready for certificate issuance right now."
            : `No matches for "${search}".`}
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
              <div className="text-xs text-slate-400">
                {r.internshipTitle} · {r.domain}
              </div>
            </div>
            <span className="pill bg-cyan-500/10 text-cyan-400">Completed</span>
            <button
              onClick={() => handleIssue(r.id)}
              disabled={issuingId === r.id}
              className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50"
            >
              <ShieldCheck size={15} />{" "}
              {issuingId === r.id ? "Issuing..." : "Issue Certificate"}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Certificates;
