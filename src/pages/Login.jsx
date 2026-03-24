import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { toast } from "react-toastify";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: ""
  });

  const [errors, setErrors] = useState({});
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

  const validateField = (field, value) => {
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

  useEffect(() => {
    const logoutNotice = sessionStorage.getItem("logoutNotice");
    if (logoutNotice) {
      toast.error(logoutNotice);
      sessionStorage.removeItem("logoutNotice");
    }
  }, []);

  const validate = () => {
    const newErrors = {};
    ["email", "password", "role"].forEach((field) => {
      const message = validateField(field, form[field]);
      if (message) newErrors[field] = message;
    });

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // 🔥 LOGIN API DOES NOT NEED ROLE
      const response = await loginUser({
        email: form.email,
        password: form.password
      });

      const user = response.data;

      // 🔥 ROLE CHECK AFTER LOGIN
      if (user.role !== form.role) {
        setErrors({
          api: "Invalid role selected for this user"
        });
        return;
      }
     
      const formattedUser = {
            id: user.userId,   // 🔥 FIX HERE
            name: user.name,
            email: user.email,
        role: user.role,
        profile: user.profile
            };


      sessionStorage.setItem("user", JSON.stringify(formattedUser));
      toast.success("Logged in successfully.");

      if (user.role === "PROJECT_OWNER") {
        navigate("/owner/dashboard");
      } else {
        navigate("/assignee/dashboard");
      }

    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Invalid credentials";

      setErrors({ api: message });
    }
  };

  return (
   <div className="d-flex justify-content-center" style={{ paddingTop: "40px", marginTop: "25px", paddingBottom: "40px" }}>
      <div className="col-md-4 mx-auto card card-dark p-4">
        <h2 className="text-center text-danger mb-4">Login</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter email"
            className="form-control mb-1"
            value={form.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
          />
          {errors.email && <p className="error-text">{errors.email}</p>}

          <input
            type="password"
            placeholder="Enter password"
            className="form-control mb-1 mt-3"
            value={form.password}
            onChange={(e) => handleFieldChange("password", e.target.value)}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <select
            className="form-control mb-1 mt-3"
            value={form.role}
            onChange={(e) => handleFieldChange("role", e.target.value)}
          >
            <option value="">Select Role</option>
            <option value="PROJECT_OWNER">Project Owner</option>
            <option value="ASSIGNEE">Assignee</option>
          </select>
          {errors.role && <p className="error-text">{errors.role}</p>}

          <button className="btn btn-red w-100 mt-4">Login</button>

          {/* API errors  */}
          {errors.api && <p className="error-text mt-2">{errors.api}</p>}

          <p className="text-center text-secondary mt-3 mb-0" style={{ fontSize: "0.9rem" }}>
            New user?{" "}
            <span
              className="text-danger"
              style={{ cursor: "pointer", textDecoration: "underline" }}
              onClick={() => navigate("/signup")}
            >
              Create an account
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;