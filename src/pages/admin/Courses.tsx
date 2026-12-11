import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Search,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import "./Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

type Course = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  image: string;
  created_by: number | null;
  created_at?: string;
  updated_at?: string;
};

type CourseFormData = {
  title: string;
  description: string;
  category: string;
  price: string;
  image: string;
};

type ApiCourse = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number | string;
  image: string | null;
  created_by: number | null;
  created_at?: string;
  updated_at?: string;
};

const emptyCourseForm: CourseFormData = {
  title: "",
  description: "",
  category: "",
  price: "0",
  image: "",
};

const getToken = () =>
  localStorage.getItem("coursehub_token") ||
  sessionStorage.getItem("coursehub_token");

const Courses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [courseForm, setCourseForm] =
    useState<CourseFormData>(emptyCourseForm);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getAuthHeaders = (): HeadersInit => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchCourses = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setPageError("Your session has expired. Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setPageError("");

      const response = await fetch(`${API_URL}/admin/courses`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load courses.");
      }

      const rows: ApiCourse[] = data.courses || data;

      if (!Array.isArray(rows)) {
        throw new Error("The Courses API returned an unexpected response.");
      }

      setCourses(
        rows.map((course) => ({
          id: course.id,
          title: course.title,
          description: course.description || "",
          category: course.category,
          price: Number(course.price) || 0,
          image: course.image || "",
          created_by: course.created_by ?? null,
          created_at: course.created_at,
          updated_at: course.updated_at,
        }))
      );
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to load courses."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  const filteredCourses = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return courses.filter((course) => {
      return (
        course.title.toLowerCase().includes(searchValue) ||
        course.category.toLowerCase().includes(searchValue) ||
        course.description.toLowerCase().includes(searchValue)
      );
    });
  }, [courses, search]);

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setCourseForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const resetModal = () => {
    setIsModalOpen(false);
    setEditingCourseId(null);
    setCourseForm(emptyCourseForm);
    setFormError("");
  };

  const openAddModal = () => {
    setEditingCourseId(null);
    setCourseForm(emptyCourseForm);
    setFormError("");
    setSuccessMessage("");
    setIsModalOpen(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourseId(course.id);
    setCourseForm({
      title: course.title,
      description: course.description,
      category: course.category,
      price: String(course.price),
      image: course.image,
    });
    setFormError("");
    setSuccessMessage("");
    setIsModalOpen(true);
  };

  const handleSubmitCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const token = getToken();

    if (!token) {
      setFormError("Your session has expired. Please log in again.");
      return;
    }

    const price = Number(courseForm.price);

    if (!Number.isFinite(price) || price < 0) {
      setFormError("Please enter a valid price (zero or greater).");
      return;
    }

    if (
      courseForm.image.trim() &&
      !/^https?:\/\/.+/i.test(courseForm.image.trim())
    ) {
      setFormError("Please enter a valid image URL starting with http:// or https://.");
      return;
    }

    const payload = {
      title: courseForm.title.trim(),
      description: courseForm.description.trim(),
      category: courseForm.category.trim(),
      price,
      image: courseForm.image.trim() || null,
    };

    try {
      setIsSubmitting(true);

      const isEditing = editingCourseId !== null;
      const endpoint = isEditing
        ? `${API_URL}/admin/courses/${editingCourseId}`
        : `${API_URL}/admin/courses`;

      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save course.");
      }

      resetModal();
      setSuccessMessage(
        isEditing
          ? "Course updated successfully."
          : "Course created successfully."
      );

      await fetchCourses();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to save course."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course? Its associated video records may also be deleted if your database uses ON DELETE CASCADE."
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      setPageError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setPageError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/admin/courses/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete course.");
      }

      setSuccessMessage("Course deleted successfully.");
      await fetchCourses();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to delete course."
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Courses</h1>
          <p>Manage all courses available on CourseHub.</p>
        </div>

        <button
          className="admin-primary-button"
          type="button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add New Course
        </button>
      </div>

      {pageError && <div className="video-form-error">{pageError}</div>}
      {successMessage && (
        <div className="video-success-message">{successMessage}</div>
      )}

      <div className="admin-summary-grid">
        <div className="admin-summary-card">
          <div className="admin-summary-icon blue">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Total Courses</span>
            <h2>{courses.length}</h2>
          </div>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>All Courses</h2>
            <p>View and manage your courses.</p>
          </div>

          <div className="admin-table-filters">
            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Created By</th>
                <th>Price</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    Loading courses...
                  </td>
                </tr>
              ) : filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <div className="admin-course-info">
                        {course.image ? (
                          <img src={course.image} alt={course.title} />
                        ) : (
                          <div className="admin-course-placeholder">
                            <BookOpen size={22} />
                          </div>
                        )}
                        <strong>{course.title}</strong>
                      </div>
                    </td>
                    <td>{course.category}</td>
                    <td>
                      {course.created_by
                        ? `Admin #${course.created_by}`
                        : "—"}
                    </td>
                    <td>${course.price.toFixed(2)}</td>
                    <td>—</td>
                    <td>
                      <div className="admin-action-buttons">
                        <button
                          type="button"
                          title="Edit course"
                          aria-label="Edit course"
                          onClick={() => openEditModal(course)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          title="Delete course"
                          aria-label="Delete course"
                          onClick={() => void handleDelete(course.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    {search ? "No matching courses found." : "No courses found. Click Add New Course to create your first course."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredCourses.length} of {courses.length} courses
        </div>
      </div>

      {isModalOpen && (
        <div
          className="course-modal-overlay"
          onClick={resetModal}
          role="presentation"
        >
          <div
            className="course-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
          >
            <div className="course-modal-header">
              <div>
                <h2 id="course-modal-title">
                  {editingCourseId ? "Edit Course" : "Add New Course"}
                </h2>
                <p>
                  {editingCourseId
                    ? "Update the course information."
                    : "Enter the details to create a new course."}
                </p>
              </div>

              <button
                type="button"
                className="course-modal-close"
                onClick={resetModal}
                aria-label="Close popup"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitCourse}>
              <div className="course-modal-body">
                {formError && (
                  <div className="video-form-error">{formError}</div>
                )}

                <div className="course-form-group">
                  <label htmlFor="course-title">Course Title *</label>
                  <input
                    id="course-title"
                    type="text"
                    name="title"
                    placeholder="Enter course title"
                    value={courseForm.title}
                    onChange={handleInputChange}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="course-form-group">
                  <label htmlFor="course-description">Description *</label>
                  <textarea
                    id="course-description"
                    name="description"
                    placeholder="Enter course description"
                    rows={4}
                    value={courseForm.description}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="course-form-row">
                  <div className="course-form-group">
                    <label htmlFor="course-category">Category *</label>
                    <input
                      id="course-category"
                      type="text"
                      name="category"
                      placeholder="e.g. Web Development"
                      value={courseForm.category}
                      onChange={handleInputChange}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="course-form-group">
                    <label htmlFor="course-price">Price *</label>
                    <input
                      id="course-price"
                      type="number"
                      name="price"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      value={courseForm.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="course-form-group">
                  <label htmlFor="course-image">Course Image URL</label>
                  <input
                    id="course-image"
                    type="url"
                    name="image"
                    placeholder="https://example.com/course-image.jpg"
                    value={courseForm.image}
                    onChange={handleInputChange}
                  />
                  <small>
                    Enter an image URL. Image file uploading is not included yet.
                  </small>
                </div>
              </div>

              <div className="course-modal-footer">
                <button
                  type="button"
                  className="course-cancel-button"
                  onClick={resetModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingCourseId
                      ? "Update Course"
                      : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;