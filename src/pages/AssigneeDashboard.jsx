import { useEffect, useMemo, useState } from "react";
import { getIssuesByAssignee } from "../services/issueService";
import { getAllUsers } from "../services/userService";
import { getProjectById } from "../services/projectService";
import AssigneeIssueListItem from "../components/AssigneeIssueListItem";
import AssigneeSidebar from "../components/AssigneeSidebar";
import "../styles/ownerDashboard.css";

function AssigneeDashboard() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const getUserId = (userItem) => userItem?.id ?? userItem?.userId;
  const assigneeId = getUserId(user);

  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [issueSearch, setIssueSearch] = useState("");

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
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      if (!assigneeId) {
        setIssues([]);
        setProjects([]);
        return;
      }

      // Fetch issues and users in parallel
      const [issuesRes, usersRes] = await Promise.all([
        getIssuesByAssignee(assigneeId),
        getAllUsers(),
      ]);

      const fetchedIssues = issuesRes.data || [];

      const uniqueProjectIds = [
        ...new Set(
          fetchedIssues
            .map((issue) =>
              issue.projectId ??
              (typeof issue.project === "object"
                ? issue.project?.id ?? issue.project?.projectId
                : issue.project)
            )
            .filter((projectId) => projectId !== undefined && projectId !== null && projectId !== "")
        ),
      ];

      const projectResponses = await Promise.all(
        uniqueProjectIds.map((projectId) =>
          getProjectById(projectId).catch(() => ({ data: null }))
        )
      );

      const allProjects = projectResponses
        .map((response) => response.data)
        .filter(Boolean);

      setIssues(fetchedIssues);
      setUsers(usersRes.data || []);
      setProjects(allProjects);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to load your tasks";
      setError(msg);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };

  // Enrich issues with project names, sort: active by priority first, completed always last
  const enrichedIssues = useMemo(() => {
    const searchText = issueSearch.trim().toLowerCase();

    return issues.map((issue) => {
      const issueProjectId =
        issue.projectId ??
        (typeof issue.project === "object"
          ? issue.project?.id ?? issue.project?.projectId
          : issue.project);

      const matchedProject = (projects || []).find(
        (p) => String(p.id ?? p.projectId) === String(issueProjectId)
      );

      return {
        ...issue,
        projectName:
          matchedProject?.projectName ||
          (typeof issue.project === "object" ? issue.project?.projectName : "") ||
          `Project #${issueProjectId ?? "N/A"}`,
      };
    }).filter((issue) => {
      if (!searchText) return true;

      const summary = (issue.summary || "").toLowerCase();
      const description = (issue.description || "").toLowerCase();

      return summary.includes(searchText) || description.includes(searchText);
    }).sort((a, b) => {
      const aCompleted = a.status === "COMPLETED";
      const bCompleted = b.status === "COMPLETED";
      if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
      return (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3);
    });
  }, [issues, projects, issueSearch]);

  const handleStatusUpdate = (issueId, newStatus) => {
    setIssues((prev) =>
      prev.map((iss) =>
        iss.id === issueId ? { ...iss, status: newStatus } : iss
      )
    );
  };

  return (
    <div className="d-flex owner-dashboard">
      <AssigneeSidebar user={resolvedLoggedInUser} taskCount={issues.filter((i) => i.status !== "COMPLETED").length} />

      <div className="container-fluid owner-dashboard-content py-3">
        <div className="mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <h3 className="text-danger mb-0">Total Tasks</h3>

            <input
              type="text"
              className="form-control owner-select"
              placeholder="Search by summary or description"
              value={issueSearch}
              onChange={(e) => setIssueSearch(e.target.value)}
              style={{ maxWidth: "420px" }}
            />
          </div>

          <p className="text-secondary">
            You have total{" "}
            <strong className="text-light">
              {issues.length}
            </strong>{" "}
             tasks
            {issues.length !== 1 ? "s" : ""}.
          </p>
        </div>

        {loading && (
          <p className="text-secondary text-center mt-5">Loading your tasks…</p>
        )}

        {!loading && error && (
          <p className="error-text text-center mt-5">{error}</p>
        )}

        {!loading && !error && issues.length === 0 && (
          <p className="text-secondary text-center mt-5">
            You have no assigned tasks yet.
          </p>
        )}

        {!loading && !error && enrichedIssues.length > 0 && (
          <div style={{ maxWidth: "1200px" }}>
            {enrichedIssues.map((issue) => (
              <AssigneeIssueListItem
                key={issue.id}
                issue={issue}
                onStatusUpdate={handleStatusUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AssigneeDashboard;