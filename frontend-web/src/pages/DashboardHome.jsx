import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, Users, CheckSquare, Award, Plus, UserPlus, ArrowUpRight } from 'lucide-react'
import { getInternships } from '../api/internshipApi'
import { getInterns, getInternEnrollments } from '../api/internApi'
import { getTasks } from '../api/taskApi'
import { getAllCertificates } from '../api/certificateApi'
import { AuthContext } from '../context/AuthContext'
import AnimatedNumber from '../components/AnimatedNumber'
import CreateInternshipModal from '../components/CreateInternshipModal'
import AddInternModal from '../components/AddInternModal'
import AssignTaskModal from '../components/AssignTaskModal'

const fadeUp = { hidden: { opacity: 0, y: 14 }, show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06 } }) }

function StatCard({ icon: Icon, badge, badgeColor, value, label, sub, index, accentFrom, accentTo }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" custom={index} className="glass-card p-4 hover:border-white/20 hover:-translate-y-1 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${accentFrom} ${accentTo}`}>
          <Icon size={16} className="text-white" />
        </div>
        {badge && <span className={`pill ${badgeColor}`}>{badge}</span>}
      </div>
      <div className="text-2xl font-bold"><AnimatedNumber value={value} /></div>
      <div className="text-sm text-slate-400 mt-0.5">{label}</div>
      {sub}
    </motion.div>
  )
}

function DashboardHome() {
  const [internships, setInternships] = useState([])
  const [interns, setInterns] = useState([])
  const [tasks, setTasks] = useState([])
  const [certCount, setCertCount] = useState(0)
  const [placements, setPlacements] = useState([])
  const [loading, setLoading] = useState(true)
  const { company } = useContext(AuthContext)
  const navigate = useNavigate()
  const [showCreateInternship, setShowCreateInternship] = useState(false)
  const [showAddIntern, setShowAddIntern] = useState(false)
  const [showAssignTask, setShowAssignTask] = useState(false)
  const openCount = internships.filter((i) => i.status === "OPEN").length

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [i1, i2, i3, i4] = await Promise.all([
        getInternships(), getInterns(), getTasks(), getAllCertificates().catch(() => ({ data: [] }))
      ])
      setInternships(i1.data); setInterns(i2.data); setTasks(i3.data); setCertCount(i4.data.length)

      const enrollmentResults = await Promise.all(i2.data.map((it) => getInternEnrollments(it.id).catch(() => ({ data: [] }))))
      const placementRows = i2.data.map((intern, idx) => {
        const enrollments = enrollmentResults[idx].data
        const ongoing = enrollments.find((e) => e.status === 'ONGOING')
        if (!ongoing) return null
        const t = i3.data.filter((x) => x.enrollmentId === ongoing.id)
        const done = t.filter((x) => x.status === 'COMPLETED').length
        const internship = i1.data.find((ins) => ins.id === ongoing.internshipId)
        return { intern, internshipTitle: internship?.title, done, total: t.length, status: ongoing.status }
      }).filter(Boolean).slice(0, 3)
      setPlacements(placementRows)
    } finally { setLoading(false) }
  }

  const activeInternships = internships.filter((i) => i.status === 'ACTIVE' || i.status === 'OPEN').length
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length
  const needsAttention = tasks.filter((t) => t.status === 'SUBMITTED').length

  if (loading) return <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-accentC border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div>
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="flex justify-between items-start flex-wrap gap-3 mb-6">
        <div>
          <div className="text-sm text-slate-400">Good {new Date().getHours() < 18 ? 'afternoon' : 'evening'} 👋</div>
          <div className="flex items-center gap-3 mt-1">
            <h1 className="text-3xl font-bold">{company?.companyName}</h1>
            <span className="pill bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Verified Org</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAddIntern(true)} className="glass-card px-4 py-2 text-sm font-medium flex items-center gap-2 hover:border-white/20 transition">
            <UserPlus size={15} /> Add Intern
          </button>
          <button onClick={() => setShowAssignTask(true)} className="glass-card px-4 py-2 text-sm font-medium flex items-center gap-2 hover:border-white/20 transition">
            <CheckSquare size={15} /> Assign Task
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <StatCard icon={Briefcase} index={1} value={internships.length} label={`Internships · ${activeInternships} active`} badge={openCount ? `${openCount} open` : undefined} badgeColor="bg-emerald-500/10 text-emerald-400" accentFrom="from-violet-500" accentTo="to-purple-600" />
        <StatCard icon={Users} index={2} value={interns.length} label="Active Interns" accentFrom="from-cyan-500" accentTo="to-blue-600" />
        <StatCard icon={CheckSquare} index={3} value={tasks.length} label={`Tasks · ${completedTasks} done`} badgeColor="bg-amber-500/10 text-amber-400" badge={tasks.length ? `${Math.round(completedTasks / tasks.length * 100)}%` : '0%'} accentFrom="from-amber-500" accentTo="to-orange-600" />
        <StatCard icon={Award} index={4} value={certCount} label="Certificates" badge="On-Chain" badgeColor="bg-emerald-500/10 text-emerald-400" accentFrom="from-emerald-500" accentTo="to-teal-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={5} className="lg:col-span-2 glass-card p-5">
          <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">Needs your attention</div>
          {needsAttention > 0 ? (
            <>
              <div className="text-xl font-bold mb-1"><AnimatedNumber value={needsAttention} /> task{needsAttention !== 1 ? 's' : ''} submitted for review</div>
              <p className="text-sm text-slate-400 mb-4">Interns are waiting on your feedback.</p>
            </>
          ) : (
            <>
              <div className="text-xl font-bold mb-1">You're all caught up! 🎉</div>
              <p className="text-sm text-slate-400 mb-4">No pending reviews or task approvals right now.</p>
            </>
          )}
          <div className="flex gap-3">
            <button onClick={() => navigate('/dashboard/tasks')} className="text-sm font-medium text-cyan-400 flex items-center gap-1 hover:gap-2 transition-all">
              Review tasks <ArrowUpRight size={14} />
            </button>
            <button onClick={() => navigate('/dashboard/internships')} className="text-sm font-medium text-slate-400 hover:text-slate-200">Manage Internships</button>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6} className="glass-card p-5">
          <div className="text-xs uppercase tracking-wide text-slate-400 mb-3">Quick Actions</div>
          <div className="flex flex-col gap-1">
            {[
              { icon: Briefcase, label: 'Create internship', onClick: () => setShowCreateInternship(true) },
              { icon: UserPlus, label: 'Add intern', onClick: () => setShowAddIntern(true) },
              { icon: CheckSquare, label: 'Assign task', onClick: () => setShowAssignTask(true) },
              { icon: Award, label: 'Issue certificate', onClick: () => navigate('/dashboard/certificates') },
            ].map((a) => (
              <button key={a.label} onClick={a.onClick} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition text-left">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><a.icon size={15} className="text-cyan-400" /></div>
                <span className="text-sm">{a.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {placements.length > 0 && (
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={7} className="glass-card p-5">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="font-semibold">Active Intern Placement Progress</div>
              <div className="text-xs text-slate-400">Current active interns and their task progress</div>
            </div>
            <button onClick={() => navigate('/dashboard/interns')} className="text-sm text-cyan-400">View All</button>
          </div>
          <div className="flex flex-col gap-3">
            {placements.map((p) => {
              const pct = p.total ? Math.round((p.done / p.total) * 100) : 0
              return (
                <div key={p.intern.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {p.intern.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{p.intern.name}</div>
                    <div className="text-xs text-slate-400">{p.internshipTitle}</div>
                  </div>
                  <div className="w-32 hidden sm:block">
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 w-16 text-right">Tasks: {p.done}/{p.total}</div>
                  <div className="text-sm font-semibold w-10 text-right">{pct}%</div>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      <CreateInternshipModal show={showCreateInternship} onClose={() => setShowCreateInternship(false)} onCreated={() => { setShowCreateInternship(false); fetchData() }} />
      <AddInternModal show={showAddIntern} onClose={() => setShowAddIntern(false)} onAdded={() => { setShowAddIntern(false); fetchData() }} />
      <AssignTaskModal show={showAssignTask} onClose={() => setShowAssignTask(false)} onAssigned={() => { setShowAssignTask(false); fetchData() }} />
    </div>
  )
}

export default DashboardHome