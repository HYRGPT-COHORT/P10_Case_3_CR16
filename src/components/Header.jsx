import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import CustomModal from "./CustomModal";
import { toast } from "react-toastify";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (!storedUser) {
      setUser(null);
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch {
      setUser(null);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    setUser(null);
    setShowLogoutModal(false);
    toast.success("Logged out successfully.");
    navigate("/");
  };

  return (
    <nav className="navbar navbar-dark bg-black px-4 border-bottom border-danger">
      <h4
        className="text-danger m-0"
        style={{ cursor: "pointer" }}
        onClick={() => {
          if (!user) {
            navigate("/");
          } else if (user.role === "PROJECT_OWNER") {
            navigate("/owner/dashboard");
          } else {
            navigate("/assignee/dashboard");
          }
        }}
      >
        Issue Tracker
      </h4>

      <div>
        {!user ? (
          <>
            <button
              className="btn btn-outline-light me-2"
              onClick={() => navigate("/login")}
            >
              Login
            </button>

            <button
              className="btn btn-red"
              onClick={() => navigate("/signup")}
            >
              Signup
            </button>
          </>
        ) : (
          <button className="btn btn-red" onClick={() => setShowLogoutModal(true)}>
            Logout
          </button>
        )}
      </div>

      <CustomModal
        show={showLogoutModal}
        title="Confirm Logout"
        message="Are you sure you want to log out?"
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
        confirmText="Logout"
      />
    </nav>
  );
}

export default Header;