import {
  BookOpen,
  Users,
  Video,
  GraduationCap,
} from "lucide-react";

import "./Dashboard.css";

const Dashboard = () => {

  const statistics = [
    {
      title: "Total Courses",
      value: "24",
      icon: BookOpen,
    },
    {
      title: "Total Students",
      value: "350",
      icon: Users,
    },
    {
      title: "Total Videos",
      value: "120",
      icon: Video,
    },
    {
      title: "Total Enrollments",
      value: "480",
      icon: GraduationCap,
    },
  ];

  return (
    <div className="admin-dashboard">

      <div className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Welcome to your CourseHub administration panel.</p>
      </div>

      <div className="dashboard-stats">

        {statistics.map((item) => {

          const Icon = item.icon;

          return (
            <div className="dashboard-stat-card" key={item.title}>

              <div className="dashboard-stat-icon">
                <Icon size={24} />
              </div>

              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>

            </div>
          );
        })}

      </div>

      <div className="dashboard-welcome-card">
        <h2>Welcome to CourseHub Admin Panel!</h2>

        <p>
          Manage your courses, videos, students and enrollments
          from one place.
        </p>
      </div>

    </div>
  );
};

export default Dashboard;