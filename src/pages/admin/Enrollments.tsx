import { useMemo, useState } from "react";
import {
  Search,
  GraduationCap,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import "./Dashboard.css";

type Enrollment = {
  id: number;
  student: string;
  email: string;
  course: string;
  enrolledDate: string;
  status: "Active" | "Completed" | "Pending" | "Cancelled";
};

const initialEnrollments: Enrollment[] = [
  {
    id: 1,
    student: "Robert Johnson",
    email: "robert@example.com",
    course: "React JS Complete Course",
    enrolledDate: "Nov 10, 2026",
    status: "Active",
  },
  {
    id: 2,
    student: "Emily Wilson",
    email: "emily@example.com",
    course: "Node.js for Beginners",
    enrolledDate: "Nov 12, 2026",
    status: "Completed",
  },
  {
    id: 3,
    student: "Michael Smith",
    email: "michael@example.com",
    course: "TypeScript Masterclass",
    enrolledDate: "Nov 15, 2026",
    status: "Pending",
  },
  {
    id: 4,
    student: "Sophia Brown",
    email: "sophia@example.com",
    course: "UI/UX Design Fundamentals",
    enrolledDate: "Nov 18, 2026",
    status: "Active",
  },
  {
    id: 5,
    student: "James Miller",
    email: "james@example.com",
    course: "React JS Complete Course",
    enrolledDate: "Nov 20, 2026",
    status: "Cancelled",
  },
];

const Enrollments = () => {
  const [enrollments] = useState(initialEnrollments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enrollment) => {
      const matchesSearch =
        enrollment.student.toLowerCase().includes(search.toLowerCase()) ||
        enrollment.email.toLowerCase().includes(search.toLowerCase()) ||
        enrollment.course.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || enrollment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [enrollments, search, statusFilter]);

  return (
    <div className="admin-page">

      <div className="admin-page-heading">
        <div>
          <h1>Enrollments</h1>
          <p>Manage student course enrollments.</p>
        </div>
      </div>

      <div className="admin-summary-grid">

        <div className="admin-summary-card">
          <div className="admin-summary-icon blue">
            <GraduationCap size={22} />
          </div>
          <div>
            <span>Total Enrollments</span>
            <h2>{enrollments.length}</h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Active Enrollments</span>
            <h2>
              {enrollments.filter((item) => item.status === "Active").length}
            </h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pending Enrollments</span>
            <h2>
              {enrollments.filter((item) => item.status === "Pending").length}
            </h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <span>Cancelled Enrollments</span>
            <h2>
              {enrollments.filter((item) => item.status === "Cancelled").length}
            </h2>
          </div>
        </div>

      </div>

      <div className="admin-table-card">

        <div className="admin-table-toolbar">
          <div>
            <h2>All Enrollments</h2>
            <p>View student enrollment details.</p>
          </div>

          <div className="admin-table-filters">

            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search enrollments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter enrollments by status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Email Address</th>
                <th>Course</th>
                <th>Enrolled Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredEnrollments.map((enrollment) => (
                <tr key={enrollment.id}>
                  <td>
                    <strong>{enrollment.student}</strong>
                  </td>
                  <td>{enrollment.email}</td>
                  <td>{enrollment.course}</td>
                  <td>{enrollment.enrolledDate}</td>
                  <td>
                    <span
                      className={`admin-status ${
                        enrollment.status === "Active" ||
                        enrollment.status === "Completed"
                          ? "success"
                          : enrollment.status === "Pending"
                          ? "warning"
                          : "danger"
                      }`}
                    >
                      {enrollment.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredEnrollments.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-empty-state">
                    No enrollments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredEnrollments.length} of {enrollments.length} enrollments
        </div>

      </div>
    </div>
  );
};

export default Enrollments;