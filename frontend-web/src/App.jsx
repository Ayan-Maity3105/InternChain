import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Login from "./pages/Login";
import DashboardLayout from "./pages/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import Internships from "./pages/Internships";
import InternshipDetail from "./pages/InternshipDetail";
import Interns from "./pages/Interns";
import InternDetail from "./pages/InternDetail";
import Enrollments from "./pages/Enrollments";
import Tasks from "./pages/Tasks";
import Feedback from "./pages/Feedback";
import AllFeedback from "./pages/AllFeedback";
import Reports from "./pages/Reports";
import Certificates from "./pages/Certificates";
import AllCertificates from "./pages/AllCertificates";
import ProtectedRoute from "./routes/ProtectedRoute";
import Insights from "./pages/Insights";
import Ledger from "./pages/Ledger";
import Profile from "./pages/Profile";
import AuditLog from "./pages/AuditLog";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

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
          <Route path="internships/:id" element={<InternshipDetail />} />

          <Route path="interns" element={<Interns />} />
          <Route path="interns/:id" element={<InternDetail />} />

          <Route path="enrollments" element={<Enrollments />} />

          <Route path="tasks" element={<Tasks />} />

          <Route path="feedback" element={<Feedback />} />
          <Route path="feedback/all" element={<AllFeedback />} />

          <Route path="reports" element={<Reports />} />

          <Route path="certificates" element={<Certificates />} />
          <Route path="certificates/all" element={<AllCertificates />} />

          <Route path="insights" element={<Insights />} />
          <Route path="ledger" element={<Ledger />} />
          <Route path="audit-log" element={<AuditLog />} />

          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
