
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Eye,
} from "lucide-react";

import { Link } from "react-router";
// Student record returned by the backend
interface Student {
  id: number;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Students = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch students from PostgreSQL through the backend API
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("coursehub_token") ||
          sessionStorage.getItem("coursehub_token");

        if (!token) {
          setError("Authentication token not found. Please log in again.");
          return;
        }

        const response = await fetch(
          `${API_URL}/admin/users?role=student`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch students");
        }

        setStudents(data.users || []);
      } catch (err) {
        console.error("Fetch students error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching students."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Search and filter students
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.full_name.toLowerCase().includes(search.toLowerCase()) ||
        student.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || statusFilter === "Active";

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  // Format registration date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-page">

      <div className="admin-page-heading">
        <div>
          <h1>Students</h1>
          <p>View and manage registered CourseHub students.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="admin-summary-grid">

        <div className="admin-summary-card">
          <div className="admin-summary-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <span>Active Students</span>
            <h2>{students.length}</h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon orange">
            <UserX size={22} />
          </div>
          <div>
            <span>Inactive Students</span>
            <h2>0</h2>
          </div>
        </div>

      </div>

      {/* Students Table */}
      <div className="admin-table-card">

        <div className="admin-table-toolbar">
          <div>
            <h2>All Students</h2>
            <p>Manage your registered student accounts.</p>
          </div>

          <div className="admin-table-filters">

            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter students by status"
            >
              <option value="All">All Students</option>
              <option value="Active">Active</option>
            </select>

          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-data-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Email Address</th>
                <th>Joined Date</th>
                <th>Enrolled Courses</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    Loading students...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    {error}
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>

                    <td>
                      <div className="admin-student-info">
                        <div className="admin-student-avatar">
                          {student.full_name.charAt(0).toUpperCase()}
                        </div>

                        <strong>{student.full_name}</strong>
                      </div>
                    </td>

                    <td>{student.email}</td>

                    <td>{formatDate(student.created_at)}</td>

                    <td>0</td>

                    <td>
                      <span className="admin-status success">
                        Active
                      </span>
                    </td>

                    <td>
                      <div className="admin-action-buttons">
                        <Link to={`/admin/students/${student.id}`}>
                          <Eye size={16} />
                        </Link>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    No students found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredStudents.length} of {students.length} students
        </div>

      </div>
    </div>
  );
};

export default Students;
