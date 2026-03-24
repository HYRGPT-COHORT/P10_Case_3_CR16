import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function IssueCard({ issue }) {
  const navigate = useNavigate();
  const assigneeName = issue.assigneeName || "Unassigned";
  const shortDescription = issue.description
    ? issue.description.length > 100
      ? `${issue.description.slice(0, 100)}...`
      : issue.description
    : "No description";

  const [avatarSrc, setAvatarSrc] = useState(issue.assigneeProfile || "");

  useEffect(() => {
    setAvatarSrc(issue.assigneeProfile || "");
  }, [issue.assigneeProfile]);

  return (
    <div
      className="card card-dark issue-card p-2 mt-2"
      style={{ cursor: "pointer" }}
      onClick={() => navigate(`/issue/${issue.id}`)}
    >
      <h6 style={{ color: "#f3f4f6", fontWeight: 600 }}>{issue.summary}</h6>

      <p style={{ fontSize: "0.8rem", color: "#bbb" }}>{shortDescription}</p>

      <div className="d-flex justify-content-between align-items-center">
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

        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={assigneeName}
              style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
              onError={() => setAvatarSrc("")}
            />
          ) : (
            <div
              className="d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: "28px", height: "28px", background: "#2b2b2b", color: "#fff", fontSize: "0.75rem", flexShrink: 0 }}
            >
              {assigneeName.charAt(0).toUpperCase()}
            </div>
          )}
          <small
            className="text-light"
            style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "90px" }}
            title={assigneeName}
          >
            {assigneeName}
          </small>
        </div>
      </div>

      <small style={{ color: "#888" }}>{issue.createdOn}</small>
    </div>
  );
}

export default IssueCard;