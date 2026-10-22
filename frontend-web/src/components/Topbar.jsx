import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import { AuthContext } from '../context/AuthContext'

function Topbar({ onSearch }) {
  const { company, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  const handleLogout = () => {
    setOpen(false)
    navigate('/', { replace: true })
    logout()
  }

  const goProfile = () => {
    setOpen(false)
    navigate('/dashboard/profile')
  }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 h-16 px-4 lg:px-6 bg-bg0/80 backdrop-blur border-b border-white/[0.06] mt-14 lg:mt-0">
      <button
        onClick={onSearch}
        className="inline-flex items-center gap-2 text-sm text-slate-400 bg-bg2 border border-white/[0.06] rounded-lg px-3 py-2 hover:border-white/20 transition sm:w-64"
        aria-label="Search"
      >
        <Search size={15} />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="ml-auto hidden md:inline text-[10px] text-slate-500 border border-white/10 rounded px-1.5 py-0.5">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>

      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-sm font-bold">
            {company?.companyName?.charAt(0).toUpperCase() || 'C'}
          </div>
          <div className="hidden sm:block text-right leading-tight">
            <div className="text-sm font-semibold">{company?.companyName || 'Company'}</div>
            <div className="text-[11px] text-slate-400">Company Account</div>
          </div>
          <ChevronDown size={14} className="text-slate-400" />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute right-0 mt-2 w-56 bg-bg2 border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden">
              <div className="px-4 py-3 text-xs text-slate-400 border-b border-white/5 truncate">
                Signed in as {company?.email}
              </div>
              <button onClick={goProfile} className="w-full text-left px-4 py-2.5 text-sm hover:bg-white/5">
                Company profile
              </button>
              <div className="border-t border-white/5" />
              <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-white/5">
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

export default Topbar