import api from "./api";

// Admin login
export const loginAdmin = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  // Save authentication token
  const token = response.data.data.token;

  localStorage.setItem("adminToken", token);

  return response.data;
};

// Get logged-in admin
export const getAdminProfile = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.data.admin;
};

// Admin logout
export const logoutAdmin = () => {
  localStorage.removeItem("adminToken");
};
