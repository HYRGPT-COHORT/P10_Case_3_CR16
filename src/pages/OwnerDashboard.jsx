import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProjectsByOwner, deleteProject } from "../services/projectService";
import { getIssuesByAssignee, getIssuesByProject } from "../services/issueService";
import { getAllUsers } from "../services/userService";
import IssueColumn from "../components/IssueColumn";
import OwnerSidebar from "../components/OwnerSidebar";
import OwnerProjectSummary from "../components/OwnerProjectSummary";
import OwnerFilters from "../components/OwnerFilters";
import CustomModal from "../components/CustomModal";
import { toast } from "react-toastify";
import "../styles/ownerDashboard.css";

function OwnerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const getUserId = (userItem) => userItem?.id ?? userItem?.userId;

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);

  const [filters, setFilters] = useState({
    assignee: "",
    priority: "",
  });
  const [issueSearch, setIssueSearch] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [fetchingProjects, setFetchingProjects] = useState(true);

  const selectedProject = useMemo(
    () => projects.find((project) => String(project.id) === String(selectedProjectId)) || null,
    [projects, selectedProjectId]
  );

  const resolvedLoggedInUser = useMemo(() => {
    if (!user) return null;

    const sessionUserId = String(getUserId(user));
    const matchedUser = users.find(
      (currentUser) => String(getUserId(currentUser)) === sessionUserId
    );

    if (matchedUser) {
      return {
        ...user,
        profile: matchedUser.profile,
      };
    }

    return user;
  }, [user, users]);

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchIssues();
  }, [selectedProjectId, filters.assignee]);

  const fetchProjects = async () => {
    setFetchingProjects(true);
    try {
      const ownerId = getUserId(user);

      if (!ownerId) {
        setProjects([]);
        setSelectedProjectId("");
        return;
      }

      const res = await getProjectsByOwner(ownerId);
      setProjects(res.data);

      if (res.data.length > 0) {
        const savedProjectId = sessionStorage.getItem("selectedProjectId");
        const isValidSaved = savedProjectId && res.data.some(
          (p) => String(p.id) === savedProjectId
        );
        setSelectedProjectId(isValidSaved ? savedProjectId : String(res.data[0].id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingProjects(false);
    }
  };

  const fetchIssues = async () => {
    try {
      if (!selectedProjectId) {
        setIssues([]);
        return;
      }

      const res = filters.assignee
        ? await getIssuesByAssignee(Number(filters.assignee))
        : await getIssuesByProject(selectedProjectId);

      const fetchedIssues = filters.assignee
        ? (res.data || []).filter((issue) => {
            const issueProjectId =
              issue.projectId ?? issue.project ?? issue.project?.id ?? issue.project?.projectId;

            if (issueProjectId === undefined || issueProjectId === null) {
              return true;
            }

            return String(issueProjectId) === String(selectedProjectId);
          })
        : res.data || [];

      setIssues(fetchedIssues);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDeleteProject = async () => {
    if (!selectedProjectId) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteProject(selectedProjectId);
      setShowDeleteConfirm(false);
      // Refresh projects list
      const ownerId = getUserId(user);
      const res = await getProjectsByOwner(ownerId);
      const remaining = res.data || [];
      setProjects(remaining);
      const nextId = remaining.length > 0 ? String(remaining[0].id) : "";
      setSelectedProjectId(nextId);
      if (nextId) sessionStorage.setItem("selectedProjectId", nextId);
      else sessionStorage.removeItem("selectedProjectId");
      setIssues([]);
      toast.success("Project deleted successfully.");
      // notify sidebar to refresh counts immediately
      try {
        window.dispatchEvent(new Event("ownerCountsUpdated"));
      } catch (e) {
        // ignore if dispatching fails in non-browser test env
      }
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to delete project";
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const groupedIssues = useMemo(() => {
    const searchText = issueSearch.trim().toLowerCase();
    const grouped = {
      TO_DO: [],
      DEVELOPMENT: [],
      TESTING: [],
      COMPLETED: [],
    };

    issues.forEach((issue) => {
      if (filters.priority && issue.priority !== filters.priority) return;

      const assignee = users.find(
        (currentUser) => String(getUserId(currentUser)) === String(issue.assignee)
      );
      const assigneeName = issue.assigneeName || assignee?.name || "Unassigned";

      if (searchText) {
        const matchesIssueSearch =
          String(issue.id || "").toLowerCase().includes(searchText) ||
          (issue.summary || "").toLowerCase().includes(searchText) ||
          (issue.description || "").toLowerCase().includes(searchText);

        if (!matchesIssueSearch) return;
      }

      const enrichedIssue = {
        ...issue,
        assigneeName,
        assigneeProfile: issue.assigneeProfile || assignee?.profile || "",
      };

      grouped[issue.status]?.push(enrichedIssue);
    });

    return grouped;
  }, [issues, users, filters.priority, issueSearch]);

  if (fetchingProjects) {
    return (
      <div className="d-flex owner-dashboard">
        <OwnerSidebar user={resolvedLoggedInUser} />
        <div className="container-fluid owner-dashboard-content py-3 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "60vh" }}>
          <p className="text-secondary mb-0">Loading projects…</p>
        </div>
      </div>
    );
  }

  if (!deleting && projects.length === 0) {
    return (
      <div className="d-flex owner-dashboard">
        <OwnerSidebar user={resolvedLoggedInUser} />
        <div className="container-fluid owner-dashboard-content py-3 d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "60vh" }}>
          <h4 className="text-light mb-2">No Projects Yet</h4>
          <p className="text-secondary mb-4">You haven't created any projects. Create one to start tracking issues.</p>
          <button className="btn btn-red" onClick={() => navigate("/create-project")}>
            Create Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex owner-dashboard">
      <OwnerSidebar user={resolvedLoggedInUser} />

      <div className="container-fluid owner-dashboard-content py-3">
        <div className="mb-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-6">
              <label className="form-label owner-filter-label">Project</label>
              <select
                className="form-control owner-select owner-project-select"
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  sessionStorage.setItem("selectedProjectId", e.target.value);
                }}
              >
                {projects.length === 0 ? (
                  <option value="">No projects found</option>
                ) : (
                  projects.map((project) => (
                    <option key={project.id} value={String(project.id)}>
                      {project.projectName}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label owner-filter-label">Search Issue</label>
              <input
                type="text"
                className="form-control owner-select"
                placeholder="Search by issue id, summary, description"
                value={issueSearch}
                onChange={(e) => setIssueSearch(e.target.value)}
              />
            </div>
          </div>
          {deleteError && <p className="error-text mt-1 mb-0">{deleteError}</p>}
        </div>

        <OwnerProjectSummary
          ownerName={resolvedLoggedInUser?.name}
          selectedProject={selectedProject}
          onDeleteProject={() => {
            setDeleteError("");
            setShowDeleteConfirm(true);
          }}
          disableDelete={!selectedProjectId || deleting}
        />

        <OwnerFilters
          filters={filters}
          users={users}
          onFilterChange={handleFilterChange}
        />

        <div className="row g-3">
          {Object.keys(groupedIssues).map((status) => (
            <div className="col-md-6 col-lg-3" key={status}>
              <IssueColumn title={status.replace("_", " ")} issues={groupedIssues[status]} />
            </div>
          ))}
        </div>
      </div>

      {/* Delete confirmation modal */}
      <CustomModal
        show={showDeleteConfirm}
        title="Delete Project"
        message={`Are you sure you want to delete "${selectedProject?.projectName}"? This action cannot be undone.`}
        onClose={() => { setShowDeleteConfirm(false); setDeleteError(""); }}
        onConfirm={handleDeleteProject}
        confirmText={deleting ? "Deleting…" : "Yes, Delete"}
      />

    </div>
  );

}

export default OwnerDashboard;