import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { Mail, CalendarDays, Hash, Check } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { getCompanyProfile, updateCompanyProfile } from "../api/authApi";

const SIZES = [
  ["STARTUP", "Startup"],
  ["SME", "SME"],
  ["ENTERPRISE", "Enterprise"],
];

const toForm = (p) => ({
  companyName: p?.companyName || "",
  industry: p?.industry || "",
  companySize: p?.companySize || "",
});

function Profile() {
  const { updateCompany } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(toForm(null));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getCompanyProfile()
      .then((res) => {
        setProfile(res.data);
        setForm(toForm(res.data));
      })
      .catch(() => setError("Failed to load your profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setSaved(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const dirty =
    profile &&
    (form.companyName !== (profile.companyName || "") ||
      form.industry !== (profile.industry || "") ||
      form.companySize !== (profile.companySize || ""));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await updateCompanyProfile({
        companyName: form.companyName.trim(),
        industry: form.industry.trim(),
        companySize: form.companySize,
      });
      const merged = { ...profile, ...res.data };
      setProfile(merged);
      setForm(toForm(merged));
      updateCompany(merged);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!profile) return <p className="text-red-400 text-sm">{error || "Profile unavailable."}</p>;

  const inputClass =
    "w-full bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-400/50";
  const sizeLabel = SIZES.find(([v]) => v === profile.companySize)?.[1];
  const memberSince = profile.createdAt?.split?.("T")[0];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">Company profile</h1>
        <p className="text-sm text-slate-400 mt-1">Manage how your organisation appears on InternChain.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-5 mb-4 flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xl font-bold shrink-0">
          {profile.companyName?.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="text-lg font-bold truncate">{profile.companyName}</div>
          <div className="flex items-center gap-2 flex-wrap mt-1">
            {profile.industry && <span className="pill bg-white/5 text-slate-300">{profile.industry}</span>}
            {sizeLabel && <span className="pill bg-cyan-500/10 text-cyan-400">{sizeLabel}</span>}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 lg:col-span-2 min-w-0 flex flex-col gap-4"
        >
          <h2 className="text-base font-semibold">Organisation details</h2>

          <div>
            <label className="text-xs text-slate-400 mb-1 block">Company name</label>
            <input name="companyName" value={form.companyName} onChange={handleChange} required className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Industry</label>
              <input
                name="industry"
                value={form.industry}
                onChange={handleChange}
                placeholder="e.g. IT, Finance, Healthcare"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Company size</label>
              <select name="companySize" value={form.companySize} onChange={handleChange} required className={inputClass}>
                <option value="">Select size</option>
                {SIZES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="submit"
              disabled={!dirty || saving || !form.companyName.trim()}
              className="text-sm font-semibold px-5 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:opacity-90 transition disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
            {dirty && !saving && (
              <button
                type="button"
                onClick={() => setForm(toForm(profile))}
                className="text-sm text-slate-400 hover:text-slate-200 transition"
              >
                Discard
              </button>
            )}
            {saved && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-1 text-sm text-emerald-400"
              >
                <Check size={14} /> Saved
              </motion.span>
            )}
          </div>
        </motion.form>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-5 min-w-0"
        >
          <h2 className="text-base font-semibold mb-3">Account</h2>
          {[
            [Mail, "Login email", profile.email],
            [Hash, "Company ID", profile.id ? `IC-${profile.id}` : null],
            [CalendarDays, "Member since", memberSince],
          ]
            .filter(([, , value]) => value)
            .map(([Icon, label, value]) => (
              <div key={label} className="flex items-center gap-3 py-2.5 border-b border-white/[0.06] last:border-0">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                  <Icon size={14} className="text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
                  <div className="text-sm truncate">{value}</div>
                </div>
              </div>
            ))}
          <p className="text-xs text-slate-500 mt-3">
            Your login email can't be changed from here. The profile endpoint only accepts name, industry and size.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Profile;