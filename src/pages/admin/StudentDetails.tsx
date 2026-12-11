
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, User,BookOpen } from "lucide-react";
import "./StudentDetails.css";

interface Student {
  id: number;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const StudentDetails = () => {
  const { id } = useParams<{ id: string }>();

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const token =
          localStorage.getItem("coursehub_token") ||
          sessionStorage.getItem("coursehub_token");

        if (!token) {
          throw new Error("Please log in as an admin.");
        }

        const response = await fetch(
          `${API_URL}/admin/users/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch student");
        }

        setStudent(data.student);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchStudent();
    }
  }, [id]);

  if (loading) return <p>Loading student details...</p>;
  if (error) return <p>{error}</p>;
  if (!student) return <p>Student not found.</p>;

  return (
  <div className="admin-page">

    <Link
      to="/admin/students"
      className="student-back-link"
    >
      <ArrowLeft size={18} />
      Back to Students
    </Link>

    <div className="student-page-heading">
      <h1>Student Details</h1>
      <p>View and manage student account information.</p>
    </div>

    <div className="student-details-card">

      <div className="student-profile-header">

        <div className="student-avatar">
          <User size={36} />
        </div>

        <div className="student-profile-info">
          <h2>{student.full_name}</h2>
          <p>{student.email}</p>

          <span className="student-role-badge">
            {student.role}
          </span>
        </div>

      </div>

      <div className="student-information">

        <h3>Personal Information</h3>

        <div className="student-info-grid">

          <div className="student-info-item">
            <span>Student ID</span>
            <strong>#{student.id}</strong>
          </div>

          <div className="student-info-item">
            <span>Account Role</span>
            <strong>{student.role}</strong>
          </div>

          <div className="student-info-item">
            <span>Registration Date</span>
            <strong>
              {new Date(student.created_at).toLocaleDateString("en-IN")}
            </strong>
          </div>

          <div className="student-info-item">
            <span>Last Updated</span>
            <strong>
              {new Date(student.updated_at).toLocaleDateString("en-IN")}
            </strong>
          </div>

        </div>

      </div>

    </div>

    <section className="student-enrollment-section">

      <div className="student-enrollment-heading">
        <h2>Enrolled Courses</h2>
        <p>Courses enrolled by this student will appear here.</p>
      </div>

      <div className="student-empty-enrollment">

        <div className="student-empty-enrollment-icon">
          <BookOpen size={25} />
        </div>

        <h3>No Courses Enrolled Yet</h3>

        <p>
          This student has not enrolled in any courses yet.
        </p>

      </div>

    </section>

  </div>
);
};

export default StudentDetails;
