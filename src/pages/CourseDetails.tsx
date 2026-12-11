
import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
} from "react-router";

import CourseVideoPlayer from "../components/CourseVideoPlayer";
import type { Course, CourseVideo } from "../types/course";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getStudentToken = () => {
  return (
    localStorage.getItem("coursehub_token") ||
    sessionStorage.getItem("coursehub_token")
  );
};

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState<Course | null>(null);
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [selectedVideo, setSelectedVideo] =
    useState<CourseVideo | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = getStudentToken();

  useEffect(() => {
    if (!token) {
      navigate(
        `/login?redirect=${encodeURIComponent(location.pathname)}`,
        { replace: true }
      );
      return;
    }

    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const courseResponse = await fetch(
          `${API_URL}/courses/${courseId}`
        );

        const courseData = await courseResponse.json();

        if (!courseResponse.ok) {
          throw new Error(
            courseData.message || "Unable to fetch course"
          );
        }

        setCourse(courseData.course);

        const videosResponse = await fetch(
          `${API_URL}/courses/${courseId}/videos`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const videosData = await videosResponse.json();

        if (videosResponse.status === 401) {
          localStorage.removeItem("coursehub_token");
          sessionStorage.removeItem("coursehub_token");

          navigate(
            `/login?redirect=${encodeURIComponent(location.pathname)}`,
            { replace: true }
          );
          return;
        }

        if (!videosResponse.ok) {
          throw new Error(
            videosData.message || "Unable to fetch lessons"
          );
        }

        const lessonList: CourseVideo[] = videosData.videos || [];

        setVideos(lessonList);

        // Automatically select the first published lesson.
        setSelectedVideo(lessonList[0] || null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId, token, navigate, location.pathname]);

  if (!token) {
    return <div className="courses-message">Redirecting to login...</div>;
  }

  if (loading) {
    return <div className="courses-message">Loading course...</div>;
  }

  if (error) {
    return <div className="courses-error">{error}</div>;
  }

  if (!course) {
    return <div className="courses-message">Course not found.</div>;
  }

  return (
    <div className="course-learning-page">
      <div className="learning-header">
        <button
          className="back-courses-button"
          onClick={() => navigate("/courses")}
        >
          ← All Courses
        </button>

        <h1>{course.title}</h1>
        <p>{course.description}</p>
      </div>

      <div className="learning-layout">
        <main className="learning-main">
          <div className="learning-video-container">
            {selectedVideo ? (
              <CourseVideoPlayer
                video={selectedVideo}
                token={token}
              />
            ) : (
              <div className="video-empty">
                No published lessons available for this course.
              </div>
            )}
          </div>

          {selectedVideo && (
            <div className="selected-lesson-info">
              <span>Lesson {selectedVideo.lesson_order}</span>
              <h2>{selectedVideo.title}</h2>

              {selectedVideo.description && (
                <p>{selectedVideo.description}</p>
              )}
            </div>
          )}

          <div className="course-about">
            <h2>About This Course</h2>
            <p>{course.description}</p>
          </div>
        </main>

        <aside className="lesson-sidebar">
          <div className="lesson-sidebar-header">
            <h2>Course Content</h2>
            <span>{videos.length} Lessons</span>
          </div>

          <div className="lesson-list">
            {videos.map((video, index) => (
              <button
                key={video.id}
                className={`lesson-item ${
                  selectedVideo?.id === video.id ? "active" : ""
                }`}
                onClick={() => setSelectedVideo(video)}
              >
                <span className="lesson-number">
                  {index + 1}
                </span>

                <span className="lesson-text">
                  <strong>{video.title}</strong>

                  {video.duration && (
                    <small>{video.duration}</small>
                  )}
                </span>

                <span className="lesson-play-icon">
                  ▶
                </span>
              </button>
            ))}

            {videos.length === 0 && (
              <p className="no-lessons">
                No lessons available yet.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetails;
