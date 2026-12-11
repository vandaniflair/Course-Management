import { useState } from "react";
import {
  Menu,
  Bell,
  UserCircle,
  ChevronDown,
} from "lucide-react";

import "./AdminHeader.css";

type AdminHeaderProps = {
  openSidebar: () => void;
};

const AdminHeader = ({
  openSidebar,
}: AdminHeaderProps) => {

  const [showProfile, setShowProfile] = useState(false);

  const savedUser =
    localStorage.getItem("coursehub_user") ||
    sessionStorage.getItem("coursehub_user");

  const user = savedUser
    ? JSON.parse(savedUser)
    : null;

  return (
    <header className="admin-header">

      <div className="admin-header-left">

        <button
          className="admin-menu-toggle"
          onClick={openSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2>Admin Panel</h2>
          <p>Welcome back, manage your CourseHub</p>
        </div>

      </div>

      <div className="admin-header-right">

        <button
          className="admin-notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="admin-profile-container">

          <button
            className="admin-profile-button"
            onClick={() => setShowProfile(!showProfile)}
          >
            <UserCircle size={34} />

            <div className="admin-profile-info">
              <strong>
                {user?.full_name || "Administrator"}
              </strong>
              <span>Admin</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="admin-profile-dropdown">
              <p>{user?.email}</p>
              <span>Administrator Account</span>
            </div>
          )}

        </div>

      </div>

    </header>
  );
};

export default AdminHeader;