import { NavLink } from "react-router";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Users,
  GraduationCap,
  Settings,
  LogOut,
  X,
} from "lucide-react";

import "./AdminSidebar.css";

type AdminSidebarProps = {
  isOpen: boolean;
  closeSidebar: () => void;
};

const AdminSidebar = ({
  isOpen,
  closeSidebar,
}: AdminSidebarProps) => {

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      title: "Courses",
      path: "/admin/courses",
      icon: BookOpen,
    },
    {
      title: "Videos",
      path: "/admin/videos",
      icon: Video,
    },
    {
      title: "Students",
      path: "/admin/students",
      icon: Users,
    },
    {
      title: "Enrollments",
      path: "/admin/enrollments",
      icon: GraduationCap,
    },
    {
      title: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("coursehub_token");
    localStorage.removeItem("coursehub_user");

    sessionStorage.removeItem("coursehub_token");
    sessionStorage.removeItem("coursehub_user");

    window.dispatchEvent(new Event("authChanged"));

    window.location.href = "/login";
  };

  return (
    <>
      {isOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`admin-sidebar ${
          isOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-logo">

          <div className="admin-logo-icon">
            <GraduationCap size={25} />
          </div>

          <div className="admin-logo-text">
            <h2>CourseHub</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>

        </div>

        <div className="admin-sidebar-menu">

          <p className="admin-menu-heading">
            MAIN MENU
          </p>

          <nav>
            {menuItems.map((item) => {

              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    isActive
                      ? "admin-menu-link active"
                      : "admin-menu-link"
                  }
                >
                  <Icon size={19} />

                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </nav>

        </div>

        <div className="admin-sidebar-bottom">

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>

      </aside>
    </>
  );
};

export default AdminSidebar;