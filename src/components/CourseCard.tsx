
import { Link } from "react-router";
import type { Course } from "../types/course";

interface CourseCardProps {
  course: Course;
}

const CourseCard = ({ course }: CourseCardProps) => {
  return (
    <div className="course-card">
      <Link
        to={`/courses/${course.id}`}
        className="course-card-image-link"
      >
        {course.image ? (
          <img
            src={course.image}
            alt={course.title}
            className="course-card-image"
          />
        ) : (
          <div className="course-card-placeholder">
            No Course Image
          </div>
        )}
      </Link>

      <div className="course-card-content">
        <span className="course-category">
          {course.category}
        </span>

        <h3>{course.title}</h3>

        <p>{course.description}</p>

        <div className="course-card-footer">
          <strong className="course-free-label">
            {Number(course.price) === 0
              ? "Free"
              : `₹${Number(course.price).toFixed(2)}`}
          </strong>

          <Link
            to={`/courses/${course.id}`}
            className="course-view-button"
          >
            View Course
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
