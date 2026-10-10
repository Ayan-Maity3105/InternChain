import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import NodesBackground from '../components/NodesBackground'

function DashboardLayout() {
  return (
    <div className="relative min-h-screen">
      <NodesBackground />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="flex-1 min-w-0 lg:ml-60">
          <Topbar />
          <div className="p-4 lg:p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout