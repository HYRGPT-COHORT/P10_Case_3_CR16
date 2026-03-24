import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

function ProtectedRoute({ children, allowedRole }) {
  const [authStatus, setAuthStatus] = useState("loading");

  useEffect(() => {
    const user = JSON.parse(sessionStorage.getItem("user"));

    if (!user) {
      setAuthStatus("unauthenticated");
      return;
    }

    if (allowedRole && user.role !== allowedRole) {
      sessionStorage.removeItem("user");
      sessionStorage.setItem(
        "logoutNotice",
        "Access denied for this resource.You have been logged out for security reasons."
      );
      setAuthStatus("unauthorized");
      return;
    }

    setAuthStatus("authorized");
  }, [allowedRole]);

  if (authStatus === "loading") {
    return null;
  }

  if (authStatus === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  if (authStatus === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;