import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { getUserById } from "../services/userService";
import { getProjectsByOwner } from "../services/projectService";
import { getIssuesByProject } from "../services/issueService";
import "../styles/ownerDashboard.css";

function OwnerSidebar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = user?.name || "Project Owner";
  const initials = userName.charAt(0).toUpperCase();
  const resolvedUserId = user?.id ?? user?.userId;

  const [imageLoaded, setImageLoaded] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [userEmail, setUserEmail] = useState(user?.email || "");
  const [issuesCreated, setIssuesCreated] = useState(null);
  const [projectsCreated, setProjectsCreated] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const resolveProfileImage = async () => {
      const defaultProfileUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        initials
      )}&background=1a1a1a&color=fff`;

      const sessionProfile = typeof user?.profile === "string" ? user.profile.trim() : "";
      const sessionEmail = typeof user?.email === "string" ? user.email.trim() : "";

      if (sessionProfile) {
        if (isMounted) {
          setProfileImage(sessionProfile);
          setImageLoaded(false);
          if (sessionEmail) setUserEmail(sessionEmail);
        }
        return;
      }

      if (!resolvedUserId) {
        if (isMounted) {
          setProfileImage(defaultProfileUrl);
          setImageLoaded(false);
        }
        return;
      }

      try {
        const response = await getUserById(resolvedUserId);
        const data = response?.data || {};
        const fetchedProfile = typeof data.profile === "string" ? data.profile.trim() : "";
        const fetchedEmail = typeof data.email === "string" ? data.email.trim() : "";

        // try several possible count field names from backend
        const fetchedIssues = data.issuesCreated ?? data.issuesCount ?? data.createdIssuesCount ?? data.issuesCreatedCount ?? null;
        const fetchedProjects = data.projectsCreated ?? data.projectsCount ?? data.createdProjectsCount ?? data.projectsCreatedCount ?? null;

        if (isMounted) {
          setProfileImage(fetchedProfile || defaultProfileUrl);
          setImageLoaded(false);
          if (fetchedEmail) setUserEmail(fetchedEmail);
          if (fetchedIssues !== undefined) setIssuesCreated(fetchedIssues);
          if (fetchedProjects !== undefined) setProjectsCreated(fetchedProjects);
        }
      } catch {
        if (isMounted) {
          setProfileImage(defaultProfileUrl);
          setImageLoaded(false);
          if (sessionEmail) setUserEmail(sessionEmail);
        }
      }
    };

    resolveProfileImage();

    // also fetch counts: total projects and total issues created by this user
    const fetchCounts = async () => {
      if (!resolvedUserId) return;
      try {
        const projectsRes = await getProjectsByOwner(resolvedUserId);
        const projects = projectsRes?.data || [];
        if (isMounted) setProjectsCreated(projects.length ?? 0);

        // fetch issues for each project in parallel and count those created by this user
        const issuePromises = projects.map((p) => getIssuesByProject(p.id));
        const issueResponses = await Promise.all(issuePromises);

        const userIdStr = String(resolvedUserId);
        let count = 0;
        issueResponses.forEach((r) => {
          const list = r?.data || [];
          list.forEach((issue) => {
            const createdBy =
              issue.createdBy ??
              issue.createdById ??
              issue.reporter ??
              issue.reporterId ??
              issue.creator ??
              issue.userId ??
              issue.owner ??
              (issue.createdBy && issue.createdBy.id) ??
              (issue.createdBy && issue.createdBy.userId) ??
              null;

            if (createdBy !== null && String(createdBy) === userIdStr) count += 1;
          });
        });

        if (isMounted) setIssuesCreated(count);
      } catch (err) {
        if (isMounted) {
          setProjectsCreated((prev) => (prev === null ? 0 : prev));
          setIssuesCreated((prev) => (prev === null ? 0 : prev));
        }
      }
    };

    fetchCounts();

    // listen for global ownerCountsUpdated events to refresh counts immediately
    const handleOwnerCountsUpdated = () => {
      fetchCounts();
    };
    window.addEventListener("ownerCountsUpdated", handleOwnerCountsUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener("ownerCountsUpdated", handleOwnerCountsUpdated);
    };
  }, [user?.profile, resolvedUserId, initials, location.pathname]);

  const hasProfileImage = profileImage && profileImage.trim().length > 0;

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageLoaded(false);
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
        {userEmail && <div><small className="text-secondary">{userEmail}</small></div>}
        <small className="text-secondary">Project Owner</small>

        <div className="d-flex justify-content-center gap-3 mt-2">
          <div className="text-center">
            <div className="text-light fw-bold">{projectsCreated ?? "-"}</div>
            <small className="text-secondary">Projects Created</small>
          </div>
          <div className="text-center">
            <div className="text-light fw-bold">{issuesCreated ?? "-"}</div>
            <small className="text-secondary">Issues Created</small>
          </div>
        </div>
      </div>

      <h5 className="text-danger mb-3">Dashboard</h5>

      <button
        className="btn btn-outline-light w-100 mb-2"
        onClick={() => navigate("/owner/dashboard")}
      >
        Dashboard
      </button>

      <button
        className="btn btn-outline-light w-100 mb-2"
        onClick={() => navigate("/create-project")}
      >
        Create Project
      </button>

      <button
        className="btn btn-red w-100"
        onClick={() => navigate("/create-issue")}
      >
        Create Issue
      </button>
    </aside>
  );
}

export default OwnerSidebar;