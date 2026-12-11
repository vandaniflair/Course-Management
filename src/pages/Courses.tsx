
import { useEffect, useState } from "react";
import CourseCard from "../components/CourseCard";
import type { Course } from "../types/course";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Courses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${API_URL}/courses`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch courses");
        }

        setCourses(data.courses || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div className="courses-page">
      <div className="courses-banner">
        <h1>Explore Our Courses</h1>
        <p>
          Learn new skills and improve your knowledge with our
          online courses.
        </p>
      </div>

      <div className="courses-container">
        <div className="courses-heading">
          <div>
            <h2>All Courses</h2>
            <p>Explore our available learning programs.</p>
          </div>

          <span>{courses.length} Courses</span>
        </div>

        {loading && (
          <p className="courses-message">Loading courses...</p>
        )}

        {!loading && error && (
          <p className="courses-error">{error}</p>
        )}

        {!loading && !error && courses.length === 0 && (
          <p className="courses-message">
            No courses available right now.
          </p>
        )}

        {!loading && !error && courses.length > 0 && (
          <div className="courses-grid">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;
