import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateIssue } from "../services/issueService";

function AssigneeIssueCard({ issue, onStatusUpdate }) {
  const navigate = useNavigate();
  const [avatarSrc, setAvatarSrc] = useState(issue.assigneeProfile || "");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAvatarSrc(issue.assigneeProfile || "");
  }, [issue.assigneeProfile]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    if (newStatus === issue.status) return;

    setUpdating(true);
    setError("");

    try {
      const payload = {
        summary: issue.summary,
        description: issue.description,
        priority: issue.priority,
        type: issue.type,
        project: issue.projectId ?? issue.project?.id ?? issue.project,
        assignee: issue.assignee,
        createdBy: issue.createdBy,
        sprint: issue.sprint,
        storyPoint: issue.storyPoint,
        tags: issue.tags,
        status: newStatus,
      };

      await updateIssue(issue.id, payload);
      if (onStatusUpdate) {
        onStatusUpdate(issue.id, newStatus);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to update status";
      setError(msg);
      setUpdating(false);
    }
  };

  const assigneeName = issue.assigneeName || "You";

  return (
    <div
      className="card card-dark issue-card p-3 mt-2"
      style={{ cursor: "pointer" }}
      onClick={() => navigate(`/issue/${issue.id}`)}
    >
      <h6>{issue.summary}</h6>

      <p style={{ fontSize: "0.8rem", color: "#bbb", marginBottom: "0.5rem" }}>
        {issue.description}
      </p>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <span
          className={`badge ${
            issue.priority === "HIGH"
              ? "bg-danger"
              : issue.priority === "MEDIUM"
              ? "bg-warning text-dark"
              : "bg-secondary"
          }`}
        >
          {issue.priority}
        </span>

        <div className="d-flex align-items-center gap-2">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={assigneeName}
              style={{ width: "30px", height: "30px", borderRadius: "50%", objectFit: "cover" }}
              onError={() => setAvatarSrc("")}
            />
          ) : (
            <div
              className="d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: "30px", height: "30px", background: "#2b2b2b", color: "#fff", fontSize: "0.75rem" }}
            >
              {assigneeName.charAt(0).toUpperCase()}
            </div>
          )}
          <small className="text-light">{assigneeName}</small>
        </div>
      </div>

      {/* Status update dropdown – click stops propagation to parent */}
      <div>
        <select
          className="form-select form-select-sm"
          style={{
            background: "#121212",
            border: "1px solid #474747",
            color: "#ffffff",
            fontSize: "0.85rem",
            padding: "0.35rem 0.5rem",
          }}
          value={issue.status}
          onChange={handleStatusChange}
          onClick={(e) => e.stopPropagation()}
          disabled={updating}
        >
          <option value="TO_DO">TO_DO</option>
          <option value="DEVELOPMENT">DEVELOPMENT</option>
          <option value="TESTING">TESTING</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      {error && (
        <small style={{ color: "#ff4d4d", display: "block", marginTop: "0.25rem" }}>
          {error}
        </small>
      )}

      <small style={{ color: "#888", display: "block", marginTop: "0.5rem" }}>
        {issue.createdOn}
      </small>
    </div>
  );
}

export default AssigneeIssueCard;
