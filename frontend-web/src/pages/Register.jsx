import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { registerCompany } from "../api/authApi";
import NodesBackground from "../components/NodesBackground";

function Register() {
  const [formData, setFormData] = useState({ companyName: "", email: "", password: "", industry: "", companySize: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await registerCompany(formData);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  const inputClass = "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-400/50";

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <NodesBackground />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 glass-card bg-bg1 w-full max-w-md p-7">
        <h1 className="text-xl font-bold text-center mb-1">Create your account</h1>
        <p className="text-sm text-slate-400 text-center mb-6">Register your company to start managing internships</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Company Name</label>
            <input name="companyName" placeholder="Acme Corp" value={formData.companyName} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Email</label>
            <input type="email" name="email" placeholder="you@company.com" value={formData.email} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Password</label>
            <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Industry</label>
            <input name="industry" placeholder="e.g. IT, Finance, Healthcare" value={formData.industry} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Company Size</label>
            <select name="companySize" value={formData.companySize} onChange={handleChange} required className={inputClass}>
              <option value="">Select Company Size</option>
              <option value="STARTUP">Startup</option>
              <option value="SME">SME</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full text-sm font-semibold py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-50 mt-1">
            {loading ? "Please wait..." : "Register"}
          </button>
        </form>

        <p className="text-sm text-slate-400 text-center mt-5">
          Already have an account? <Link to="/login" className="text-cyan-400 font-medium hover:underline">Login</Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Register;