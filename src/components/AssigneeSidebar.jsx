import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/ownerDashboard.css";

function AssigneeSidebar({ user, taskCount }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [profileImage, setProfileImage] = useState(user?.profile || "");

  useEffect(() => {
    const defaultProfileUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      (user?.name || "Assignee").charAt(0).toUpperCase()
    )}&background=1a1a1a&color=fff`;
    setProfileImage(user?.profile || defaultProfileUrl);
    setImageLoaded(false);
  }, [user?.profile, location.pathname]);

  const userName = user?.name || "Assignee";
  const initials = userName.charAt(0).toUpperCase();
  const hasProfileImage = profileImage && profileImage.trim().length > 0;

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageLoaded(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    navigate("/");
  };

  return (
    <aside className="owner-sidebar d-flex flex-column">
      <div className="text-center mb-4">
        {hasProfileImage ? (
          <>
            <img
              src={profileImage}
              alt="profile"
              className="profile-img"
              style={{
                width: "88px",
                height: "88px",
                display: imageLoaded ? "block" : "none",
                margin: "0 auto",
              }}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
            {!imageLoaded && (
              <div
                className="d-flex align-items-center justify-content-center profile-img"
                style={{
                  width: "88px",
                  height: "88px",
                  margin: "0 auto",
                  background: "#1c1c1c",
                }}
              >
                <span className="text-light fw-bold">{initials}</span>
              </div>
            )}
          </>
        ) : (
          <div
            className="d-flex align-items-center justify-content-center profile-img"
            style={{
              width: "88px",
              height: "88px",
              margin: "0 auto",
              background: "#1c1c1c",
            }}
          >
            <span className="text-light fw-bold">{initials}</span>
          </div>
        )}
        <h6 className="mt-3 mb-1 text-light">{userName}</h6>
        <small className="text-secondary">Assignee</small>
      </div>

      <h5 className="text-danger mb-3">Dashboard</h5>

      <button
        className="btn btn-outline-light w-100 mb-2"
        onClick={() => navigate("/assignee/dashboard")}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <span>Pending Tasks</span>
        <span
          className="badge bg-danger"
          style={{ fontSize: "0.75rem", borderRadius: "9999px", minWidth: "22px" }}
        >
          {taskCount ?? 0}
        </span>
      </button>

    </aside>
  );
}

export default AssigneeSidebar;
