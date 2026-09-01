import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import DashboardLayout from './pages/DashboardLayout'
import DashboardHome from './pages/DashboardHome'
import ProtectedRoute from './routes/ProtectedRoute'
// import './App.css'
import Internships from './pages/Internships'
import CreateInternship from './pages/CreateInternship'
import Interns from './pages/Interns'
import AddIntern from './pages/AddIntern'
import Tasks from './pages/Tasks'
import AssignTask from './pages/AssignTask'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="internships" element={<Internships />} />
          <Route path="internships/create" element={<CreateInternship />} />
          <Route path="interns" element={<Interns />} />
          <Route path="interns/add" element={<AddIntern />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/assign" element={<AssignTask />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App