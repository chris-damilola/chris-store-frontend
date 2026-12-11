import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { getAdminProfile, logoutAdmin } from "../services/authService";

function AdminProtectedRoute() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await getAdminProfile();
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Admin authentication failed:", error);

        logoutAdmin();
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  if (loading) {
    return (
      <div className="admin-auth-loading">
        <p>Verifying admin access...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoute;
