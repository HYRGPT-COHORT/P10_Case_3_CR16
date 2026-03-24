import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signupUser } from "../services/authService";
import CustomModal from "../components/CustomModal";

function Signup() {
  const navigate = useNavigate();


  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    profile: "",
    role: ""
  });
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState("");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;
  const nameRegex = /^[A-Za-z\s]+$/;

  const validateField = (field, value) => {
    if (field === "name") {
      if (!value) return "Name is required";
      if (!nameRegex.test(value)) return "Name can only contain letters and spaces";
    }

    if (field === "email") {
      if (!value) return "Email is required";
      if (!emailRegex.test(value)) return "Invalid email format";
    }

    if (field === "password") {
      if (!value) return "Password is required";
      if (!passwordRegex.test(value)) {
        return "Password must be at least 6 characters long and contain letters & numbers";
      }
    }

    if (field === "role") {
      if (!value) return "Role is required";
    }

    return "";
  };

  const handleFieldChange = (field, value) => {
    const updatedForm = { ...form, [field]: value };
    setForm(updatedForm);
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
      api: ""
    }));
  };

  const validate = () => {
    const newErrors = {};
    ["name", "email", "password", "role"].forEach((field) => {
      const message = validateField(field, form[field]);
      if (message) newErrors[field] = message;
    });

    return newErrors;
  };

  const getInitials = () => {
  if (form.name) {
    const parts = form.name.trim().split(" ");
    return parts.length === 1
      ? parts[0][0]
      : parts[0][0] + parts[1][0];
  }

  if (form.email) {
    return form.email[0].toUpperCase();
  }

  return "AB";
};
  //  RANDOM IMAGE GENERATOR
const generateImage = () => {
  const randomSeed = Math.random().toString(36).substring(7);

  const imageUrl = `https://api.dicebear.com/7.x/personas/svg?seed=${randomSeed}`;

  setForm({ ...form, profile: imageUrl });
  setPreview(imageUrl);
};

  // HANDLE MANUAL URL INPUT
  const handleProfileChange = (value) => {
    setForm({ ...form, profile: value });
    setPreview(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
        const profileUrl =
  form.profile ||
  `https://ui-avatars.com/api/?name=${getInitials()}&background=1a1a1a&color=fff`;
      const payload = {
        ...form,
        profile: profileUrl, // use the generated or provided profile URL
      };

      await signupUser(payload);

      setShowModal(true);

    } catch (error) {
      const responseData = error?.response?.data;
      const message =
        responseData?.message ||
        responseData?.error ||
        responseData?.errors?.[0]?.message ||
        responseData?.errors?.[0] ||
        (typeof responseData === "string" ? responseData : "") ||
        "Signup failed. Try again.";

      setErrors({ api: message });
    }
  };

  return (
  <div className="d-flex justify-content-center" style={{ paddingTop: "40px", paddingBottom: "40px", marginTop: "25px" }}>
      <div style={{ width: "100%", maxWidth: "500px" }} className="card card-dark p-4">
        <h2 className="text-center text-danger mb-4">Signup</h2>

        <form onSubmit={handleSubmit}>
          {/* PROFILE IMAGE AND FORM FIELDS SECTION */}
          <div className="row">
            {/* IMAGE COLUMN */}
            <div className="col-md-4 d-flex flex-column align-items-center mb-3 mb-md-0">
              <img
                src={
                  preview ||
                  `https://ui-avatars.com/api/?name=${getInitials()}&background=1a1a1a&color=fff`
                }
                alt="profile"
                className="profile-img"
                style={{ width: "100px", height: "100px", objectFit: "cover", marginBottom: "10px" }}
              />
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={generateImage}
              >
                Generate Image
              </button>
            </div>

            {/* FORM FIELDS COLUMN */}
            <div className="col-md-8">
              {/* FULL NAME */}
              <input
                type="text"
                placeholder="Full Name"
                className="form-control mb-1"
                value={form.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
              />
              {errors.name && <p className="error-text">{errors.name}</p>}

              {/* ROLE */}
              <select
                className="form-control mb-1 mt-2"
                value={form.role}
                onChange={(e) => handleFieldChange("role", e.target.value)}
              >
                <option value="">Select Role</option>
                <option value="PROJECT_OWNER">Project Owner</option>
                <option value="ASSIGNEE">Assignee</option>
              </select>
              {errors.role && <p className="error-text">{errors.role}</p>}

              {/* PROFILE URL */}
              <input
                type="text"
                placeholder="Profile Image URL (optional)"
                className="form-control mb-1 mt-2"
                value={form.profile}
                onChange={(e) => handleProfileChange(e.target.value)}
              />
            </div>
          </div>

          <hr className="my-2" />

          {/* EMAIL - FULL WIDTH */}
          <input
            type="text"
            placeholder="Email"
            className="form-control mb-2"
            value={form.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
          />
          {errors.email && <p className="error-text">{errors.email}</p>}

          {/* PASSWORD - FULL WIDTH */}
          <input
            type="password"
            placeholder="Password"
            className="form-control mb-1 mt-3"
            value={form.password}
            onChange={(e) => handleFieldChange("password", e.target.value)}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <button className="btn btn-red w-100 mt-4">Signup</button>

          {/* API ERROR */}
          {errors.api && <p className="error-text mt-2">{errors.api}</p>}

          <p className="text-center text-secondary mt-3 mb-0" style={{ fontSize: "0.9rem" }}>
            Already have an account?{" "}
            <span
              className="text-danger"
              style={{ cursor: "pointer", textDecoration: "underline" }}
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>
        </form>
      </div>
      <CustomModal
        show={showModal}
        title="Signup Successful"
        message="Your account has been created successfully. Please login to continue."
        onClose={() => {
          setShowModal(false);
          setForm({
            name: "",
            email: "",
            password: "",
            profile: "",
            role: ""
          });
          setErrors({});
          setPreview("");
        }}
        onConfirm={() => navigate("/login")}
        confirmText="Login"
      />
    </div>
  );
}

export default Signup;