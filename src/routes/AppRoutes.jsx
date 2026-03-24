import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import OwnerDashboard from "../pages/OwnerDashboard";
import AssigneeDashboard from "../pages/AssigneeDashboard";
import ProtectedRoute from "./ProtectedRoute";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CreateProject from "../pages/CreateProject";
import CreateIssue from "../pages/CreateIssue";
import ViewIssue from "../pages/ViewIssue";
import EditIssue from "../pages/EditIssue";

function AppRoutes() {
  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Header />

      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute allowedRole="PROJECT_OWNER">
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assignee/dashboard"
            element={
              <ProtectedRoute allowedRole="ASSIGNEE">
                <AssigneeDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/create-project"
            element={
              <ProtectedRoute allowedRole="PROJECT_OWNER">
                <CreateProject />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-issue"
            element={
              <ProtectedRoute allowedRole="PROJECT_OWNER">
                <CreateIssue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issue/:id"
            element={
              <ProtectedRoute allowedRoles={["PROJECT_OWNER", "ASSIGNEE"]}>
                <ViewIssue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issue/:id/edit"
            element={
              <ProtectedRoute allowedRole="PROJECT_OWNER">
                <EditIssue />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>

      <Footer />
    </div>
  );
}

export default AppRoutes;
