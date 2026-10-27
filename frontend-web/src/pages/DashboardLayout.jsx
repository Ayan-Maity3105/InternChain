import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import NodesBackground from '../components/NodesBackground'
import CommandPalette from '../components/CommandPalette'

function DashboardLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="relative min-h-screen">
      <NodesBackground />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="flex-1 min-w-0 lg:ml-60">
          <Topbar onSearch={() => setPaletteOpen(true)} />
          <div className="p-4 lg:p-6">
            <Outlet />
          </div>
        </div>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}

export default DashboardLayout