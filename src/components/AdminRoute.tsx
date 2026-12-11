import { Navigate, Outlet } from "react-router";

type LoggedInUser = {
  id: number;
  full_name: string;
  email: string;
  role: string;
};

const AdminRoute = () => {
  const token =
    localStorage.getItem("coursehub_token") ||
    sessionStorage.getItem("coursehub_token");

  const savedUser =
    localStorage.getItem("coursehub_user") ||
    sessionStorage.getItem("coursehub_user");

  // If token or user information is missing
  if (!token || !savedUser) {
    return <Navigate to="/login" replace />;
  }

  let user: LoggedInUser;

  try {
    user = JSON.parse(savedUser) as LoggedInUser;
  } catch {
    return <Navigate to="/login" replace />;
  }

  // If the logged-in user is not an admin
  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // If the user is an admin, display the child route
  return <Outlet />;
};

export default AdminRoute;