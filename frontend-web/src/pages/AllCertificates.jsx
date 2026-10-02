import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Download, ShieldCheck, ArrowLeft } from "lucide-react";
import { getAllCertificates, getCertificatePdf } from "../api/certificateApi";

function AllCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => { fetchCertificates(); }, []);

  const fetchCertificates = async () => {
    setLoading(true); setError("");
    try {
      const response = await getAllCertificates();
      setCertificates(response.data);
    } catch (err) {
      setError("Failed to load certificates.");
    } finally { setLoading(false); }
  };

  const handleDownload = async (enrollmentId, e) => {
    e.stopPropagation();
    try {
      const response = await getCertificatePdf(enrollmentId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `certificate-${enrollmentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to download certificate PDF.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter((c) =>
      c.internName?.toLowerCase().includes(q) ||
      c.internshipTitle?.toLowerCase().includes(q) ||
      c.domain?.toLowerCase().includes(q) ||
      c.transactionHash?.toLowerCase().includes(q)
    );
  }, [certificates, search]);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-start flex-wrap gap-3 mb-6">
        <div>
          <button
            onClick={() => navigate("/dashboard/certificates")}
            className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 mb-2 transition"
          >
            <ArrowLeft size={14} /> Back to Certificates
          </button>
          <h1 className="text-2xl font-bold">All Certificates</h1>
          <p className="text-sm text-slate-400 mt-1">
            {certificates.length} blockchain-verified certificate{certificates.length !== 1 ? "s" : ""} issued.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search by intern, internship or hash"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg2 border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400/50"
          />
        </div>
      </motion.div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      {!loading && !error && certificates.length === 0 && (
        <p className="text-slate-400 text-sm">No certificates issued yet.</p>
      )}
      {!loading && certificates.length > 0 && filtered.length === 0 && (
        <p className="text-slate-400 text-sm">No certificates match "{search}".</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c, idx) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="glass-card p-5 hover:border-white/20 transition-colors flex flex-col"
          >
            <div className="flex justify-between items-start mb-1">
              <div className="font-semibold text-base">{c.internName}</div>
              <span className="pill bg-emerald-500/10 text-emerald-400 inline-flex items-center gap-1">
                <ShieldCheck size={12} /> Verified
              </span>
            </div>
            <div className="text-sm text-slate-400">{c.internshipTitle}</div>
            <div className="text-xs text-slate-500 mb-4">{c.domain} · {c.startDate} → {c.endDate}</div>

            {c.qrCodeBase64 && (
              <div className="self-center bg-white p-2 rounded-xl mb-4">
                <img src={`data:image/png;base64,${c.qrCodeBase64}`} alt="Certificate QR" className="w-40 h-40" />
              </div>
            )}

            <div className="text-[11px] text-slate-500 break-all mb-4">
              <span className="text-slate-400">Tx Hash: </span>{c.transactionHash}
            </div>

            <button
              onClick={(e) => handleDownload(c.enrollmentId, e)}
              className="mt-auto inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition"
            >
              <Download size={15} /> Download PDF
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default AllCertificates;