import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getIssueById } from "../services/issueService";
import { getProjectsByOwner } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import OwnerSidebar from "../components/OwnerSidebar";
import "../styles/ownerDashboard.css";
import "../styles/viewIssue.css";

const getUserId = (u) => u?.id ?? u?.userId;
const getProjectId = (p) => p?.id ?? p?.projectId;

const PRIORITY_CONFIG = {
  HIGH: { badge: "bg-danger", label: "HIGH" },
  MEDIUM: { badge: "bg-warning text-dark", label: "MEDIUM" },
  LOW: { badge: "bg-secondary", label: "LOW" },
};

const STATUS_CONFIG = {
  TO_DO: { badge: "bg-secondary", label: "TO DO" },
  DEVELOPMENT: { badge: "bg-primary", label: "DEVELOPMENT" },
  TESTING: { badge: "bg-warning text-dark", label: "TESTING" },
  COMPLETED: { badge: "bg-success", label: "COMPLETED" },
};

const TYPE_CONFIG = {
  BUG: { badge: "bg-danger", label: "BUG" },
  TASK: { badge: "bg-info text-dark", label: "TASK" },
  FEATURE: { badge: "vi-badge-feature", label: "FEATURE" },
};

function DetailRow({ label, children }) {
  return (
    <div className="vi-detail-row">
      <span className="vi-detail-label">{label}</span>
      <div className="vi-detail-value">{children}</div>
    </div>
  );
}

function ViewIssue() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const ownerId = getUserId(user);

  const [issue, setIssue] = useState(null);
  const [projectName, setProjectName] = useState("—");
  const [assigneeName, setAssigneeName] = useState("Unassigned");
  const [assigneeProfile, setAssigneeProfile] = useState("");
  const [assigneeInitial, setAssigneeInitial] = useState("?");
  const [avatarError, setAvatarError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [issueRes, usersRes, projectsRes] = await Promise.all([
          getIssueById(id),
          getAllUsers(),
          getProjectsByOwner(ownerId),
        ]);

        const fetchedIssue = issueRes.data;
        setIssue(fetchedIssue);

        // Resolve project name
        const issueProjectId =
          fetchedIssue.projectId ??
          (typeof fetchedIssue.project === "object"
            ? getProjectId(fetchedIssue.project)
            : fetchedIssue.project);

        const matchedProject = (projectsRes.data || []).find(
          (p) => String(getProjectId(p)) === String(issueProjectId)
        );
        setProjectName(
          matchedProject?.projectName ||
            (typeof fetchedIssue.project === "object"
              ? fetchedIssue.project?.projectName
              : null) ||
            "—"
        );

        // Resolve assignee
        const issueAssigneeId =
          typeof fetchedIssue.assignee === "object"
            ? getUserId(fetchedIssue.assignee)
            : fetchedIssue.assignee;

        const matchedAssignee = (usersRes.data || []).find(
          (u) => String(getUserId(u)) === String(issueAssigneeId)
        );

        if (matchedAssignee) {
          setAssigneeName(matchedAssignee.name || "Unassigned");
          setAssigneeProfile(matchedAssignee.profile || "");
          setAssigneeInitial((matchedAssignee.name || "?").charAt(0).toUpperCase());
        } else if (fetchedIssue.assigneeName) {
          setAssigneeName(fetchedIssue.assigneeName);
          setAssigneeProfile(fetchedIssue.assigneeProfile || "");
          setAssigneeInitial(fetchedIssue.assigneeName.charAt(0).toUpperCase());
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load issue.");
      } finally {
        setLoading(false);
      }
    };

    if (id && ownerId) fetchAll();
  }, [id, ownerId]);

  const parsedTags = issue?.tags
    ? issue.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="d-flex owner-page">
      <OwnerSidebar user={user} />

      <div className="container-fluid owner-page-content py-3">
        {loading && (
          <p className="text-secondary text-center mt-5">Loading issue…</p>
        )}

        {!loading && error && (
          <p className="error-text text-center mt-5">{error}</p>
        )}

        {!loading && !error && issue && (
          <div className="vi-wrapper">
            {/* ── Header ── */}
            <div className="vi-header card card-dark p-4 mb-3">
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-2">
                <div>
                  <p className="vi-issue-id mb-1">#{issue.id}</p>
                  <h3 className="vi-summary mb-2">{issue.summary}</h3>
                  <div className="d-flex flex-wrap gap-2">
                    {TYPE_CONFIG[issue.type] && (
                      <span className={`badge ${TYPE_CONFIG[issue.type].badge}`}>
                        {TYPE_CONFIG[issue.type].label}
                      </span>
                    )}
                    {PRIORITY_CONFIG[issue.priority] && (
                      <span className={`badge ${PRIORITY_CONFIG[issue.priority].badge}`}>
                        {PRIORITY_CONFIG[issue.priority].label}
                      </span>
                    )}
                    {STATUS_CONFIG[issue.status] && (
                      <span className={`badge ${STATUS_CONFIG[issue.status].badge}`}>
                        {STATUS_CONFIG[issue.status].label}
                      </span>
                    )}
                  </div>
                </div>

                <div className="d-flex gap-2 flex-shrink-0">
                  <button
                    className="btn btn-outline-light"
                    onClick={() => navigate("/owner/dashboard")}
                  >
                    ← Dashboard
                  </button>
                  <button
                    className="btn btn-red"
                    onClick={() => navigate(`/issue/${issue.id}/edit`)}
                  >
                    Edit Issue
                  </button>
                </div>
              </div>
            </div>

            {/* ── Body grid ── */}
            <div className="row g-3">
              {/* Left column — details */}
              <div className="col-lg-8">
                <div className="card card-dark p-4 h-100">
                  <h6 className="text-danger mb-3 text-uppercase" style={{ letterSpacing: "0.06em" }}>
                    Description
                  </h6>
                  <p className="vi-description">
                    {issue.description || <em className="text-secondary">No description provided.</em>}
                  </p>

                  {parsedTags.length > 0 && (
                    <>
                      <h6 className="text-danger mb-2 mt-4 text-uppercase" style={{ letterSpacing: "0.06em" }}>
                        Tags
                      </h6>
                      <div className="d-flex flex-wrap gap-2">
                        {parsedTags.map((tag) => (
                          <span key={tag} className="vi-tag">{tag}</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Right column — meta */}
              <div className="col-lg-4">
                <div className="card card-dark p-4">
                  <h6 className="text-danger mb-3 text-uppercase" style={{ letterSpacing: "0.06em" }}>
                    Details
                  </h6>

                  <DetailRow label="Project">
                    <span className="text-light">{projectName}</span>
                  </DetailRow>

                  <DetailRow label="Assignee">
                    <div className="d-flex align-items-center gap-2">
                      {assigneeProfile && !avatarError ? (
                        <img
                          src={assigneeProfile}
                          alt={assigneeName}
                          className="vi-assignee-avatar"
                          onError={() => setAvatarError(true)}
                        />
                      ) : (
                        <div className="vi-assignee-initial">
                          {assigneeInitial}
                        </div>
                      )}
                      <span className="text-light">{assigneeName}</span>
                    </div>
                  </DetailRow>

                  <DetailRow label="Sprint">
                    <span className="text-light">{issue.sprint || "—"}</span>
                  </DetailRow>

                  <DetailRow label="Story Points">
                    <span className="vi-story-point">{issue.storyPoint || "—"}</span>
                  </DetailRow>

                  <DetailRow label="Created">
                    <span className="text-secondary" style={{ fontSize: "0.85rem" }}>
                      {issue.createdOn || issue.createdAt || "—"}
                    </span>
                  </DetailRow>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewIssue;
