import { useState } from "react";
import { updateIssue } from "../services/issueService";
import CustomModal from "./CustomModal";
import { toast } from "react-toastify";

function AssigneeIssueListItem({ issue, onStatusUpdate }) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [statusBeforeUpdate, setStatusBeforeUpdate] = useState("");
  const [pendingStatus, setPendingStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (newStatus !== issue.status) {
      setStatusBeforeUpdate(issue.status);
      setPendingStatus(newStatus);
      setShowConfirmModal(true);
    }
  };

  const handleConfirmUpdate = async () => {
    setShowConfirmModal(false);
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
        status: pendingStatus,
      };

      await updateIssue(issue.id, payload);
      const successMsg = `Successfully updated the status from "${statusBeforeUpdate}" to "${pendingStatus}".`;
      toast.success(successMsg);
      if (onStatusUpdate) {
        onStatusUpdate(issue.id, pendingStatus);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to update status";
      setError(msg);
    } finally {
      setUpdating(false);
      setPendingStatus("");
      setStatusBeforeUpdate("");
    }
  };

  const PRIORITY_BADGE = {
    HIGH: "bg-danger",
    MEDIUM: "bg-warning text-dark",
    LOW: "bg-secondary",
  };

  const PRIORITY_COLOR = {
    HIGH: "#ff6b6b",
    MEDIUM: "#ffd43b",
    LOW: "#909090",
  };

  const isCompleted = issue.status === "COMPLETED";

  return (
    <>
      <div
        className="card card-dark p-4 mb-3"
        style={{
          borderLeft: `4px solid ${isCompleted ? "#3a3a3a" : (PRIORITY_COLOR[issue.priority] || "#666")}`,
          opacity: isCompleted ? 0.5 : 1,
          filter: isCompleted ? "grayscale(60%)" : "none",
          transition: "opacity 0.3s ease, filter 0.3s ease",
        }}
      >
        <div className="row g-3">
          {/* Left: Issue info */}
          <div className="col-lg-8">
            <div className="d-flex align-items-start gap-3 mb-3">
              <div>
                <h5
                  className="mb-2"
                  style={{
                    color: isCompleted ? "#777" : "#ffffff",
                    textDecoration: isCompleted ? "line-through" : "none",
                  }}
                >
                  {issue.summary}
                </h5>
              </div>
              <span className={`badge ${PRIORITY_BADGE[issue.priority]}`}>
                {issue.priority}
              </span>
            </div>

            <div className="mb-3">
              <h6 className="text-secondary mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                Description
              </h6>
              <p className="mb-0" style={{ color: "#c9c9c9", whiteSpace: "pre-wrap" }}>
                {issue.description || "—"}
              </p>
            </div>

            {issue.tags && (
              <div>
                <h6 className="text-secondary mb-2" style={{ fontSize: "0.75rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  Tags
                </h6>
                <div className="d-flex flex-wrap gap-2">
                  {issue.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((tag) => (
                      <span
                        key={tag}
                        style={{
                          background: "#2a2a2a",
                          border: "1px solid #444",
                          color: "#d0d0d0",
                          borderRadius: "9999px",
                          padding: "0.2rem 0.75rem",
                          fontSize: "0.8rem",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Details & Status */}
          <div className="col-lg-4">
            <div style={{ borderLeft: "1px solid #2a2a2a", paddingLeft: "1.5rem" }}>
              <div className="mb-3">
                <label style={{ fontSize: "0.7rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Type
                </label>
                <p className="mb-0 text-light">{issue.type}</p>
              </div>

              <div className="mb-3">
                <label style={{ fontSize: "0.7rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Project
                </label>
                <p
                  className="mb-0"
                  style={{
                    color: "#ffffff",
                    fontWeight: "700",
                    background: "#232323",
                    border: "1px solid #3d3d3d",
                    borderLeft: "4px solid #e50914",
                    borderRadius: "8px",
                    padding: "0.55rem 0.75rem",
                    marginTop: "0.35rem",
                    boxShadow: "0 0 0 1px rgba(255,255,255,0.02)",
                  }}
                >
                  {issue.projectName || "—"}
                </p>
              </div>

              <div className="mb-3">
                <label style={{ fontSize: "0.7rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Sprint
                </label>
                <p className="mb-0 text-light">{issue.sprint || "—"}</p>
              </div>

              <div className="mb-3">
                <label style={{ fontSize: "0.7rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Story Point
                </label>
                <p className="mb-0 text-light" style={{ fontWeight: "600", color: "#e50914" }}>
                  {issue.storyPoint || "—"}
                </p>
              </div>

              <div className="mb-3">
                <label style={{ fontSize: "0.7rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Created
                </label>
                <p className="mb-0 text-secondary" style={{ fontSize: "0.8rem" }}>
                  {issue.createdOn || issue.createdAt || "—"}
                </p>
              </div>

              {/* Status update */}
              <div
                style={{
                  background: "#1e1e1e",
                  border: "1.5px dashed #4a4a4a",
                  borderRadius: "8px",
                  padding: "0.65rem 0.75rem",
                  marginTop: "0.75rem",
                }}
              >
                <label
                  style={{
                    fontSize: "0.65rem",
                    color: "#9ca3af",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    marginBottom: "0.4rem",
                  }}
                >
                  ✏️ Update Status
                </label>
                <select
                  className="form-select form-select-sm"
                  style={{
                    background: "#2a2a2a",
                    border: "1px solid #3d3d3d",
                    color: "#e5e7eb",
                    fontSize: "0.9rem",
                    borderRadius: "6px",
                    cursor: updating ? "not-allowed" : "pointer",
                  }}
                  value={issue.status}
                  onChange={handleStatusChange}
                  disabled={updating}
                >
                  <option value="TO_DO">TO_DO</option>
                  <option value="DEVELOPMENT">DEVELOPMENT</option>
                  <option value="TESTING">TESTING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
                {updating && (
                  <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginTop: "0.3rem", marginBottom: 0 }}>
                    Saving…
                  </p>
                )}
              </div>

              {error && (
                <p style={{ color: "#ff4d4d", fontSize: "0.8rem", marginTop: "0.5rem" }}>
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <CustomModal
        show={showConfirmModal}
        title="Confirm Status Update"
        message={`Are you sure you want to change the status from "${statusBeforeUpdate}" to "${pendingStatus}"?`}
        onClose={() => {
          setShowConfirmModal(false);
          setPendingStatus("");
          setStatusBeforeUpdate("");
        }}
        onConfirm={handleConfirmUpdate}
        confirmText={updating ? "Updating…" : "Yes, Update"}
      />
    </>
  );
}

export default AssigneeIssueListItem;
