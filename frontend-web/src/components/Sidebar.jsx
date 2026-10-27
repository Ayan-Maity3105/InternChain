import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Briefcase, Users, ArrowLeftRight,
  CheckSquare, MessageSquare, Sparkles, ShieldCheck, Menu, X,
  Activity, Link2, ScanLine
} from 'lucide-react'
import Logo from './Logo'

const groups = [
  {
    label: 'Workspace',
    links: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/dashboard/internships', label: 'Internships', icon: Briefcase },
      { to: '/dashboard/interns', label: 'Interns', icon: Users },
      { to: '/dashboard/enrollments', label: 'Enrollments', icon: ArrowLeftRight },
      { to: '/dashboard/tasks', label: 'Tasks', icon: CheckSquare },
    ]
  },
  {
    label: 'Insights',
    links: [
      { to: '/dashboard/insights', label: 'Analytics', icon: Activity },
      { to: '/dashboard/feedback', label: 'Feedback', icon: MessageSquare },
      { to: '/dashboard/reports', label: 'AI Reports', icon: Sparkles },
    ]
  },
  {
    label: 'Verification',
    links: [
      { to: '/dashboard/certificates', label: 'Certificates', icon: ShieldCheck },
      { to: '/dashboard/ledger', label: 'Ledger', icon: Link2 },
      { to: '/dashboard/audit-log', label: 'Audit Log', icon: ScanLine },
    ]
  }
]

function SidebarContent({ onLinkClick }) {
  return (
    <>
      <div className="flex items-center gap-2 px-2 pb-4 mb-4 border-b border-white/[0.06]">
        <Logo size={36} textClass="text-lg" />
      </div>

      {groups.map((group) => (
        <div key={group.label} className="mb-4">
          <div className="px-3 mb-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            {group.label}
          </div>
          <nav className="flex flex-col gap-1">
            {group.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={onLinkClick}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all border-l-2 ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-400 font-semibold'
                      : 'text-slate-400 border-transparent hover:bg-white/5 hover:text-slate-200'
                  }`
                }
              >
                <link.icon size={16} />
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      ))}
    </>
  )
}

function Sidebar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-bg0/95 backdrop-blur border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Logo size={36} textClass="text-lg" />
        </div>
        <button onClick={() => setOpen(true)} className="p-2 rounded-lg hover:bg-white/5">
          <Menu size={20} />
        </button>
      </div>

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-60 p-4 bg-bg1 border-r border-white/[0.06] overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative w-60 h-full bg-bg1 p-4 overflow-y-auto">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 p-1 rounded hover:bg-white/5">
              <X size={18} />
            </button>
            <SidebarContent onLinkClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar