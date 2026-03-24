import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getIssueById, updateIssue } from "../services/issueService";
import { getProjectsByOwner } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import OwnerSidebar from "../components/OwnerSidebar";
import CustomModal from "../components/CustomModal";
import "../styles/ownerForms.css";

/* ── helpers ── */
const getUserId = (u) => u?.id ?? u?.userId;
const getProjectId = (p) => p?.id ?? p?.projectId;

const summaryRegex = /^[A-Za-z0-9\s\-/|.]+$/;

/* ── field-level validation (edit rules) ── */
const validateField = (name, value) => {
  const trimmed = typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "summary": {
      if (!trimmed) return "Summary is required";
      if (trimmed.length < 5) return "Summary must be at least 5 characters";
      if (trimmed.length > 100) return "Summary must be at most 100 characters";
      if (!summaryRegex.test(trimmed))
        return "Only letters, numbers, spaces and - / | . are allowed";
      return "";
    }
    case "description": {
      if (!trimmed) return "Description is required";
      if (trimmed.length < 10) return "Description must be at least 10 characters";
      if (trimmed.length > 500) return "Description must be at most 500 characters";
      return "";
    }
    case "type":
      return trimmed ? "" : "Type is required";
    case "priority":
      return trimmed ? "" : "Priority is required";
    case "status":
      return trimmed ? "" : "Status is required";
    case "assignee":
      return trimmed ? "" : "Assignee is required";
    case "sprint": {
      if (!trimmed) return "Sprint is required";
      if (!/^\d+$/.test(trimmed)) return "Sprint must be a whole number";
      return Number(trimmed) > 0 ? "" : "Sprint must be greater than 0";
    }
    case "storyPoint": {
      if (!trimmed) return "Story Point is required";
      if (!/^\d+$/.test(trimmed)) return "Story Point must be a whole number";
      return Number(trimmed) > 0 ? "" : "Story Point must be greater than 0";
    }
    case "tags":
      return trimmed.length <= 100 ? "" : "Tags must be at most 100 characters";
    default:
      return "";
  }
};

const validateAll = (form) => {
  const fields = [
    "summary", "description", "type", "priority",
    "status", "assignee", "sprint", "storyPoint", "tags",
  ];
  const errs = {};
  fields.forEach((f) => {
    const err = validateField(f, form[f]);
    if (err) errs[f] = err;
  });
  return errs;
};

/* Sprint stored as "Sprint 5" – extract the number for the form */
const parseSprintNumber = (sprint) => {
  if (!sprint) return "";
  const match = String(sprint).match(/(\d+)/);
  return match ? match[1] : String(sprint);
};

const EMPTY_FORM = {
  summary: "",
  description: "",
  type: "",
  priority: "",
  status: "",
  assignee: "",
  sprint: "",
  storyPoint: "",
  tags: "",
};

function EditIssue() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const ownerId = getUserId(user);

  const [form, setForm] = useState(EMPTY_FORM);
  const [projectName, setProjectName] = useState("");
  const [projectId, setProjectId] = useState("");
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [showModal, setShowModal] = useState(false);

  /* ── Load issue + users + projects ── */
  useEffect(() => {
    const load = async () => {
      setFetchLoading(true);
      try {
        const [issueRes, usersRes, projectsRes] = await Promise.all([
          getIssueById(id),
          getAllUsers(),
          getProjectsByOwner(ownerId),
        ]);

        const issue = issueRes.data;

        /* Resolve issue's project ID and name */
        const rawProjectId =
          issue.projectId ??
          (typeof issue.project === "object"
            ? getProjectId(issue.project)
            : issue.project);

        const matchedProject = (projectsRes.data || []).find(
          (p) => String(getProjectId(p)) === String(rawProjectId)
        );

        setProjectId(String(rawProjectId ?? ""));
        setProjectName(
          matchedProject?.projectName ||
            (typeof issue.project === "object"
              ? issue.project?.projectName
              : null) ||
            "Unknown Project"
        );

        /* Filter ASSIGNEE-role users for the dropdown */
        const assigneeUsers = (usersRes.data || []).filter(
          (u) => u.role === "ASSIGNEE"
        );
        setUsers(assigneeUsers);

        /* Resolve assignee ID */
        const rawAssigneeId =
          typeof issue.assignee === "object"
            ? String(getUserId(issue.assignee))
            : String(issue.assignee ?? "");

        /* Pre-fill the form */
        setForm({
          summary: issue.summary || "",
          description: issue.description || "",
          type: issue.type || "",
          priority: issue.priority || "",
          status: issue.status || "",
          assignee: rawAssigneeId,
          sprint: parseSprintNumber(issue.sprint),
          storyPoint: issue.storyPoint ? String(issue.storyPoint) : "",
          tags: issue.tags || "",
        });
      } catch (err) {
        setFetchError(err?.response?.data?.message || "Failed to load issue.");
      } finally {
        setFetchLoading(false);
      }
    };

    if (id && ownerId) load();
  }, [id, ownerId]);

  /* ── Field handlers ── */
  const handleChange = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "", api: "" }));
  }, []);

  const handleBlur = useCallback(
    (field) => {
      const err = validateField(field, form[field]);
      setErrors((prev) => ({ ...prev, [field]: err }));
    },
    [form]
  );

  const resetForm = () => {
    /* Re-trigger the initial load to restore original values */
    setFetchLoading(true);
    getIssueById(id)
      .then((res) => {
        const issue = res.data;
        const rawAssigneeId =
          typeof issue.assignee === "object"
            ? String(getUserId(issue.assignee))
            : String(issue.assignee ?? "");
        setForm({
          summary: issue.summary || "",
          description: issue.description || "",
          type: issue.type || "",
          priority: issue.priority || "",
          status: issue.status || "",
          assignee: rawAssigneeId,
          sprint: parseSprintNumber(issue.sprint),
          storyPoint: issue.storyPoint ? String(issue.storyPoint) : "",
          tags: issue.tags || "",
        });
        setErrors({});
      })
      .catch(() => {})
      .finally(() => setFetchLoading(false));
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        summary: form.summary.trim(),
        description: form.description.trim(),
        type: form.type,
        priority: form.priority,
        status: form.status,
        project: Number(projectId),
        assignee: Number(form.assignee),
        createdBy: Number(ownerId),
        sprint: `Sprint ${Number(form.sprint)}`,
        storyPoint: Number(form.storyPoint),
        tags: form.tags.trim(),
      };

      await updateIssue(id, payload);
      setShowModal(true);
    } catch (err) {
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to update issue";
      setErrors({ api: message });
    } finally {
      setLoading(false);
    }
  };

  /* ── Render ── */
  if (fetchLoading) {
    return (
      <div className="d-flex owner-page">
        <OwnerSidebar user={user} />
        <div className="container-fluid owner-page-content py-3 d-flex align-items-center justify-content-center">
          <p className="text-secondary">Loading issue…</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="d-flex owner-page">
        <OwnerSidebar user={user} />
        <div className="container-fluid owner-page-content py-3 d-flex align-items-center justify-content-center">
          <p className="error-text">{fetchError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex owner-page">
      <OwnerSidebar user={user} />

      <div className="container-fluid owner-page-content py-3">
        <div className="owner-form-wrapper">
          <div className="card card-dark p-4 owner-form-card">
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between mb-1 flex-wrap gap-2">
              <div>
                <h3 className="text-danger mb-1">Edit Issue</h3>
                <p className="text-secondary mb-0">
                  Update the fields below and save your changes.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => navigate(`/issue/${id}`)}
              >
                ← View Issue
              </button>
            </div>

            <hr className="border-secondary mt-3 mb-4" />

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                {/* Project – read-only */}
                <div className="col-12">
                  <label className="owner-form-label">Project</label>
                  <input
                    type="text"
                    className="form-control owner-form-control"
                    value={projectName}
                    disabled
                  />
                  <small className="text-secondary">
                    Project cannot be changed after creation.
                  </small>
                </div>

                {/* Summary */}
                <div className="col-12">
                  <label className="owner-form-label">Summary *</label>
                  <input
                    type="text"
                    placeholder="Enter summary (5–100 characters)"
                    className={`form-control owner-form-control ${errors.summary ? "is-invalid-field" : ""}`}
                    value={form.summary}
                    onChange={(e) => handleChange("summary", e.target.value)}
                    onBlur={() => handleBlur("summary")}
                    maxLength={100}
                  />
                  {errors.summary && (
                    <p className="error-text">{errors.summary}</p>
                  )}
                </div>

                {/* Description */}
                <div className="col-12">
                  <label className="owner-form-label">Description *</label>
                  <textarea
                    placeholder="Enter description (10–500 characters)"
                    className="form-control owner-form-control"
                    value={form.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    onBlur={() => handleBlur("description")}
                    maxLength={500}
                  />
                  {errors.description && (
                    <p className="error-text">{errors.description}</p>
                  )}
                </div>

                {/* Type */}
                <div className="col-md-6">
                  <label className="owner-form-label">Type *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.type}
                    onChange={(e) => handleChange("type", e.target.value)}
                    onBlur={() => handleBlur("type")}
                  >
                    <option value="">Select Type</option>
                    <option value="TASK">TASK</option>
                    <option value="BUG">BUG</option>
                    <option value="FEATURE">FEATURE</option>
                  </select>
                  {errors.type && <p className="error-text">{errors.type}</p>}
                </div>

                {/* Priority */}
                <div className="col-md-6">
                  <label className="owner-form-label">Priority *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.priority}
                    onChange={(e) => handleChange("priority", e.target.value)}
                    onBlur={() => handleBlur("priority")}
                  >
                    <option value="">Select Priority</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                  {errors.priority && (
                    <p className="error-text">{errors.priority}</p>
                  )}
                </div>

                {/* Status */}
                <div className="col-md-6">
                  <label className="owner-form-label">Status *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    onBlur={() => handleBlur("status")}
                  >
                    <option value="">Select Status</option>
                    <option value="TO_DO">TO_DO</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                    <option value="TESTING">TESTING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  {errors.status && (
                    <p className="error-text">{errors.status}</p>
                  )}
                </div>

                {/* Assignee */}
                <div className="col-md-6">
                  <label className="owner-form-label">Assignee *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.assignee}
                    onChange={(e) => handleChange("assignee", e.target.value)}
                    onBlur={() => handleBlur("assignee")}
                  >
                    <option value="">Select Assignee</option>
                    {users.map((u) => (
                      <option
                        key={String(getUserId(u))}
                        value={String(getUserId(u))}
                      >
                        {u.name}
                      </option>
                    ))}
                  </select>
                  {errors.assignee && (
                    <p className="error-text">{errors.assignee}</p>
                  )}
                </div>

                {/* Story Point */}
                <div className="col-md-6">
                  <label className="owner-form-label">Story Point *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Positive whole number, e.g. 8"
                    className="form-control owner-form-control"
                    value={form.storyPoint}
                    onChange={(e) => handleChange("storyPoint", e.target.value)}
                    onBlur={() => handleBlur("storyPoint")}
                  />
                  {errors.storyPoint && (
                    <p className="error-text">{errors.storyPoint}</p>
                  )}
                </div>

                {/* Sprint */}
                <div className="col-md-6">
                  <label className="owner-form-label">Sprint Number *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 3"
                    className="form-control owner-form-control"
                    value={form.sprint}
                    onChange={(e) => handleChange("sprint", e.target.value)}
                    onBlur={() => handleBlur("sprint")}
                  />
                  {errors.sprint && (
                    <p className="error-text">{errors.sprint}</p>
                  )}
                </div>

                {/* Tags */}
                <div className="col-12">
                  <label className="owner-form-label">Tags</label>
                  <input
                    type="text"
                    placeholder="Optional — comma-separated, e.g. frontend, auth"
                    className="form-control owner-form-control"
                    value={form.tags}
                    onChange={(e) => handleChange("tags", e.target.value)}
                    onBlur={() => handleBlur("tags")}
                    maxLength={100}
                  />
                  {errors.tags && <p className="error-text">{errors.tags}</p>}
                </div>

                {/* API error */}
                {errors.api && (
                  <div className="col-12">
                    <p className="error-text mb-0">{errors.api}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={resetForm}
                    disabled={loading || fetchLoading}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="btn btn-red"
                    disabled={loading || fetchLoading}
                  >
                    {loading ? "Saving…" : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <CustomModal
        show={showModal}
        title="Issue Updated"
        message="Your changes have been saved successfully."
        onClose={() => {
          setShowModal(false);
        }}
        onConfirm={() => navigate(`/issue/${id}`)}
        confirmText="View Issue"
      />
    </div>
  );
}

export default EditIssue;
