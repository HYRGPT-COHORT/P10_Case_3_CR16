import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProject } from "../services/projectService";
import CustomModal from "../components/CustomModal";
import OwnerSidebar from "../components/OwnerSidebar";
import "../styles/ownerForms.css";

const getUserId = (user) => user?.id ?? user?.userId;

function CreateProject() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const [form, setForm] = useState({
    projectName: "",
    startDate: "",
    endDate: "",
  });

  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const projectNameRegex = /^[A-Za-z0-9 _-]+$/;

  const getNextDateString = (dateStr, days = 1) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // ✅ VALIDATION
  const validate = () => {
    let newErrors = {};

    if (!form.projectName) {
      newErrors.projectName = "Project name is required";
    } else {
      if (/^\d/.test(form.projectName)) {
        newErrors.projectName = "Project name cannot start with a number";
      } else if (!projectNameRegex.test(form.projectName)) {
        newErrors.projectName = "Project name can only contain letters, numbers, spaces, hyphens and underscores";
      }
    }

    if (!form.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!form.endDate) {
      newErrors.endDate = "End date is required";
    }

    if (form.startDate && form.endDate) {
      if (form.endDate <= form.startDate) {
        newErrors.endDate = "End date must be later than start date";
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        projectName: form.projectName,
        projectOwner: getUserId(user),
        startDate: form.startDate,
        endDate: form.endDate,
      };

      await createProject(payload);

      // SUCCESS → SHOW MODAL
      setShowModal(true);
    } catch (error) {
      const message =
        error?.response?.data?.error || "Failed to create project";

      setErrors({ api: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex owner-page">
      <OwnerSidebar user={user} />

      <div className="container-fluid owner-page-content py-3">
        <div className="owner-form-wrapper" style={{ maxWidth: "760px" }}>
          <div className="card card-dark p-4 owner-form-card">
            <h3 className="text-danger mb-3">Create Project</h3>
            <p className="text-secondary mb-4">Create a project and start organizing issues.</p>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="owner-form-label">Project Owner</label>

                  <input
                    type="text"
                    className="form-control owner-form-control"
                    value={user?.name || ""}
                    disabled
                  />

                  <small className="text-secondary">
                    You can only create projects for yourself.
                  </small>
                </div>

                <div className="col-12">
                  <label className="owner-form-label">Project Name</label>
                  <input
                    type="text"
                    placeholder="Project Name"
                    className="form-control owner-form-control"
                    value={form.projectName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm({ ...form, projectName: value });
                      // live validation
                      let msg = "";
                      if (!value) msg = "Project name is required";
                      else if (/^\d/.test(value)) msg = "Project name cannot start with a number";
                      else if (!projectNameRegex.test(value)) msg = "Project name can only contain letters, numbers, spaces, hyphens and underscores";
                      setErrors((prev) => ({ ...prev, projectName: msg }));
                    }}
                  />
                  {errors.projectName && <p className="error-text">{errors.projectName}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Project Start Date</label>
                  <input
                    type="date"
                    className="form-control owner-form-control owner-form-date"
                    value={form.startDate}
                    onChange={(e) => {
                      const value = e.target.value;
                      const endDate = form.endDate;
                      setForm((prev) => ({ ...prev, startDate: value }));
                      let startMsg = "";
                      if (!value) startMsg = "Start date is required";

                      // update endDate error if it's now invalid relative to new start
                      let endMsg = errors.endDate || "";
                      if (endDate) {
                        if (!value) {
                          endMsg = "Select a start date first";
                        } else if (endDate <= value) {
                          endMsg = "End date must be later than start date";
                        } else {
                          endMsg = "";
                        }
                      }

                      setErrors((prev) => ({ ...prev, startDate: startMsg, endDate: endMsg }));
                    }}
                  />
                  {errors.startDate && <p className="error-text">{errors.startDate}</p>}
                </div>

                <div className="col-md-6">
                  <label className="owner-form-label">Project End Date</label>
                  <input
                    type="date"
                    className="form-control owner-form-control owner-form-date"
                    value={form.endDate}
                    min={getNextDateString(form.startDate)}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((prev) => ({ ...prev, endDate: value }));
                      let msg = "";
                      if (!value) msg = "End date is required";
                      else if (!form.startDate) msg = "Select a start date first";
                      else if (value <= form.startDate) msg = "End date must be later than start date";
                      setErrors((prev) => ({ ...prev, endDate: msg }));
                    }}
                  />
                  {errors.endDate && <p className="error-text">{errors.endDate}</p>}
                </div>

                {errors.api && (
                  <div className="col-12">
                    <p className="error-text mb-0">{errors.api}</p>
                  </div>
                )}

                <div className="col-12 d-flex justify-content-end">
                  <button className="btn btn-red" disabled={loading}>
                    {loading ? "Creating..." : "Create Project"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <CustomModal
        show={showModal}
        title="Project Created"
        message="Your project has been created successfully."
        onClose={() => {
          setShowModal(false);
          setForm({
            projectName: "",
            startDate: "",
            endDate: "",
          });
          setErrors({});
        }}
        onConfirm={() => navigate("/owner/dashboard")}
        confirmText="Go to Dashboard"
      />
    </div>
  );
}

export default CreateProject;
