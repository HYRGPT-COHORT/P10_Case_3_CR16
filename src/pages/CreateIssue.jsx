import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProjectsByOwner } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import { createIssue } from "../services/issueService";
import OwnerSidebar from "../components/OwnerSidebar";
import CustomModal from "../components/CustomModal";
import "../styles/ownerForms.css";

const INITIAL_FORM = {
  summary: "",
  description: "",
  priority: "",
  status: "",
  type: "",
  project: "",
  assignee: "",
  sprint: "",
  storyPoint: "",
  tags: "",
};

const summaryRegex = /^[A-Za-z0-9\s\-/|.]+$/;

const getUserId = (currentUser) => currentUser?.id ?? currentUser?.userId;
const getProjectId = (project) => project?.id ?? project?.projectId;

const parseTags = (tagString = "") =>
  tagString
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

const mergeTags = (existingTagsString, incomingTagsString) => {
  const existingTags = parseTags(existingTagsString);
  const incomingTags = parseTags(incomingTagsString);
  const mergedTags = Array.from(new Set([...existingTags, ...incomingTags]));
  return mergedTags.join(",");
};

const isPrime = (value) => {
  if (value <= 1) return false;
  if (value === 2) return true;
  if (value % 2 === 0) return false;

  for (let index = 3; index <= Math.sqrt(value); index += 2) {
    if (value % index === 0) return false;
  }

  return true;
};

const validateField = (name, value, formState) => {
  const trimmedValue = typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "summary": {
      if (!trimmedValue) return "Summary is required";
      if (trimmedValue.length > 150) return "Summary must be at most 150 characters";
      if (!summaryRegex.test(trimmedValue)) {
        return "Only letters, numbers, spaces and - / | . are allowed";
      }
      return "";
    }
    case "type":
      return trimmedValue ? "" : "Type is required";
    case "project":
      return trimmedValue ? "" : "Project is required";
    case "description":
      return trimmedValue.length <= 500 ? "" : "Description must be at most 500 characters";
    case "priority":
      return trimmedValue ? "" : "Priority is required";
    case "status":
      return trimmedValue ? "" : "Status is required";
    case "assignee":
      return trimmedValue ? "" : "Assignee is required";
    case "tags":
      return trimmedValue.length <= 100 ? "" : "Tags must be at most 100 characters";
    case "storyPoint": {
      if (!trimmedValue) return "";
      if (!/^\d+$/.test(trimmedValue)) return "Story Point must be numeric";
      return isPrime(Number(trimmedValue)) ? "" : "Story Point must be a prime number";
    }
    case "sprint": {
      if (!trimmedValue) return "";
      if (!/^\d+$/.test(trimmedValue)) return "Sprint must be numeric";
      return Number(trimmedValue) > 0 ? "" : "Sprint must be greater than 0";
    }
    default:
      return "";
  }
};

const validateForm = (formState) => {
  const fieldsToValidate = [
    "summary",
    "type",
    "project",
    "description",
    "priority",
    "status",
    "assignee",
    "tags",
    "storyPoint",
    "sprint",
  ];

  const validationErrors = {};

  fieldsToValidate.forEach((fieldName) => {
    const error = validateField(fieldName, formState[fieldName], formState);
    if (error) {
      validationErrors[fieldName] = error;
    }
  });

  return validationErrors;
};

function CreateIssue() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const loggedInUserId = getUserId(user);

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState(INITIAL_FORM);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const selectedTags = useMemo(() => parseTags(form.tags), [form.tags]);



  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      if (!loggedInUserId) {
        setProjects([]);
        return;
      }

      const res = await getProjectsByOwner(loggedInUserId);
      setProjects(res.data || []);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        api: error?.response?.data?.message || "Unable to fetch projects",
      }));
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      const assigneeUsers = (res.data || []).filter(
        (currentUser) => currentUser.role === "ASSIGNEE"
      );
      setUsers(assigneeUsers);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        api: error?.response?.data?.message || "Unable to fetch users",
      }));
    }
  };

  const handleFieldChange = (fieldName, value) => {
    setForm((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [fieldName]: "",
      api: "",
    }));
  };

  const handleFieldBlur = (fieldName) => {
    const error = validateField(fieldName, form[fieldName], form);

    setErrors((prev) => ({
      ...prev,
      [fieldName]: error,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setTagInput("");
    setErrors({});
  };

  const addTagsFromInput = () => {
    if (!tagInput.trim()) return;

    const mergedTags = mergeTags(form.tags, tagInput);
    handleFieldChange("tags", mergedTags);
    setTagInput("");
  };

  const removeTag = (tagToRemove) => {
    const updatedTags = selectedTags.filter((tag) => tag !== tagToRemove).join(",");
    handleFieldChange("tags", updatedTags);
  };

  const handleTagInputKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTagsFromInput();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedTags = mergeTags(form.tags, tagInput);
    const formForValidation = {
      ...form,
      tags: normalizedTags,
    };

    const validationErrors = validateForm(formForValidation);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        summary: form.summary.trim(),
        description: form.description.trim(),
        priority: form.priority,
        status: form.status,
        type: form.type,
        project: String(form.project),
        assignee: String(form.assignee),
        createdBy: String(loggedInUserId),
        sprint: form.sprint ? `Sprint ${Number(form.sprint)}` : "",
        storyPoint: form.storyPoint ? String(Number(form.storyPoint)) : "",
        tags: normalizedTags.trim(),
      };

      await createIssue(payload);
      setForm((prev) => ({ ...prev, tags: normalizedTags }));
      setTagInput("");
      setShowSuccessModal(true);

    } catch (error) {
      const message =
        error?.response?.data?.message || error?.response?.data?.error || "Failed to create issue";

      setErrors({ api: message });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex owner-page">
      <OwnerSidebar user={user} />

      <div className="container-fluid owner-page-content py-3">
        <div className="owner-form-wrapper">
          <div className="card card-dark p-4 owner-form-card">
            <h3 className="text-danger mb-3">Create Issue</h3>
            <p className="text-secondary mb-4">Fill all required details to create a new issue.</p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-12">
                  <label className="owner-form-label">Summary *</label>
                  <input
                    placeholder="Enter summary"
                    className="form-control owner-form-control"
                    value={form.summary}
                    onChange={(e) => handleFieldChange("summary", e.target.value)}
                    onBlur={() => handleFieldBlur("summary")}
                    maxLength={150}
                  />
                  {errors.summary && <p className="error-text">{errors.summary}</p>}
                </div>

                <div className="col-12">
                  <label className="owner-form-label">Description</label>
                  <textarea
                    placeholder="Enter description"
                    className="form-control owner-form-control"
                    value={form.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    onBlur={() => handleFieldBlur("description")}
                    maxLength={500}
                  />
                  {errors.description && <p className="error-text">{errors.description}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Type *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.type}
                    onChange={(e) => handleFieldChange("type", e.target.value)}
                    onBlur={() => handleFieldBlur("type")}
                  >
                    <option value="">Select Type</option>
                    <option value="TASK">TASK</option>
                    <option value="BUG">BUG</option>
                    <option value="FEATURE">FEATURE</option>
                  </select>
                  {errors.type && <p className="error-text">{errors.type}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Project *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.project}
                    onChange={(e) => handleFieldChange("project", e.target.value)}
                    onBlur={() => handleFieldBlur("project")}
                  >
                    <option value="">Select Project</option>
                    {projects.map((project) => (
                      <option key={String(getProjectId(project))} value={String(getProjectId(project))}>
                        {project.projectName}
                      </option>
                    ))}
                  </select>
                  {errors.project && <p className="error-text">{errors.project}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Priority *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.priority}
                    onChange={(e) => handleFieldChange("priority", e.target.value)}
                    onBlur={() => handleFieldBlur("priority")}
                  >
                    <option value="">Select Priority</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                  {errors.priority && <p className="error-text">{errors.priority}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Status *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.status}
                    onChange={(e) => handleFieldChange("status", e.target.value)}
                    onBlur={() => handleFieldBlur("status")}
                  >
                    <option value="">Select Status</option>
                    <option value="TO_DO">TO_DO</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                    <option value="TESTING">TESTING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  {errors.status && <p className="error-text">{errors.status}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Assignee *</label>
                  <select
                    className="form-control owner-form-control owner-form-select"
                    value={form.assignee}
                    onChange={(e) => handleFieldChange("assignee", e.target.value)}
                    onBlur={() => handleFieldBlur("assignee")}
                  >
                    <option value="">Select Assignee</option>
                    {users.map((assigneeUser) => (
                      <option
                        key={String(getUserId(assigneeUser))}
                        value={String(getUserId(assigneeUser))}
                      >
                        {assigneeUser.name}
                      </option>
                    ))}
                  </select>
                  {errors.assignee && <p className="error-text">{errors.assignee}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Story Point (Prime Number)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 2, 3, 5, 7"
                    className="form-control owner-form-control"
                    value={form.storyPoint}
                    onChange={(e) => handleFieldChange("storyPoint", e.target.value)}
                    onBlur={() => handleFieldBlur("storyPoint")}
                  />
                  {errors.storyPoint && <p className="error-text">{errors.storyPoint}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Sprint Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 5"
                    className="form-control owner-form-control"
                    value={form.sprint}
                    onChange={(e) => handleFieldChange("sprint", e.target.value)}
                    onBlur={() => handleFieldBlur("sprint")}
                  />
                  {errors.sprint && <p className="error-text">{errors.sprint}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Tags</label>
                  <div className="d-flex gap-2">
                    <input
                      placeholder="Type tag and press Enter or comma"
                      className="form-control owner-form-control"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagInputKeyDown}
                      onBlur={() => handleFieldBlur("tags")}
                      maxLength={100}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-light"
                      onClick={addTagsFromInput}
                      disabled={!tagInput.trim()}
                    >
                      Add
                    </button>
                  </div>
                  {selectedTags.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {selectedTags.map((tag) => (
                        <span key={tag} className="badge bg-secondary d-flex align-items-center gap-1">
                          {tag}
                          <button
                            type="button"
                            className="btn btn-sm p-0 text-light"
                            style={{ lineHeight: 1, minWidth: "14px" }}
                            onClick={() => removeTag(tag)}
                            aria-label={`Remove ${tag}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {errors.tags && <p className="error-text">{errors.tags}</p>}
                </div>

                {errors.api && (
                  <div className="col-12">
                    <p className="error-text mb-0">{errors.api}</p>
                  </div>
                )}

                <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={resetForm}
                    disabled={loading}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="btn btn-red"
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Issue"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <CustomModal
        show={showSuccessModal}
        title="Issue Created"
        message="Your issue has been created successfully."
        onClose={() => {
          setShowSuccessModal(false);
          resetForm();
        }}
        onConfirm={() => navigate("/owner/dashboard")}
        confirmText="Go to Dashboard"
      />
    </div>
  );
}

export default CreateIssue;