import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Search,
  Video,
  PlayCircle,
  Clock,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
} from "lucide-react";

import "./Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

type VideoStatus = "Published" | "Draft";
type VideoType = "upload" | "youtube" | "vimeo";

type CourseOption = {
  id: number;
  title: string;
};

type CourseVideo = {
  id: number;
  title: string;
  course: string;
  duration: string;
  uploadedDate: string;
  status: VideoStatus;
  courseId: number;
  description: string;
  videoUrl: string;
  videoType: VideoType;
  lessonOrder: number;
  thumbnailUrl: string;
  isFreePreview: boolean;
};

type VideoFormData = {
  title: string;
  courseId: string;
  description: string;
  videoType: VideoType;
  videoUrl: string;
  duration: string;
  lessonOrder: string;
  thumbnailUrl: string;
  status: VideoStatus;
  isFreePreview: boolean;
};

type ApiVideo = {
  id: number;
  course_id: number;
  course_title?: string;
  title: string;
  description: string | null;
  video_type: VideoType;
  video_url: string;
  duration: string | null;
  lesson_order: number;
  thumbnail_url: string | null;
  status: "draft" | "published";
  is_free_preview: boolean;
  created_at: string;
};

const emptyVideoForm: VideoFormData = {
  title: "",
  courseId: "",
  description: "",
  videoType: "upload",
  videoUrl: "",
  duration: "",
  lessonOrder: "1",
  thumbnailUrl: "",
  status: "Draft",
  isFreePreview: false,
};

const getToken = () =>
  localStorage.getItem("coursehub_token") ||
  sessionStorage.getItem("coursehub_token");

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const mapApiVideo = (video: ApiVideo): CourseVideo => ({
  id: video.id,
  title: video.title,
  course: video.course_title || `Course #${video.course_id}`,
  duration: video.duration || "—",
  uploadedDate: formatDate(video.created_at),
  status: video.status === "published" ? "Published" : "Draft",
  courseId: video.course_id,
  description: video.description || "",
  videoUrl: video.video_url,
  videoType: video.video_type,
  lessonOrder: video.lesson_order,
  thumbnailUrl: video.thumbnail_url || "",
  isFreePreview: video.is_free_preview,
});

const Videos = () => {
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<number | null>(null);
  const [videoForm, setVideoForm] = useState<VideoFormData>(emptyVideoForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getAuthHeaders = (): HeadersInit => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchVideos = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setPageError("Your session has expired. Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setPageError("");

      const response = await fetch(`${API_URL}/admin/videos`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load videos.");
      }

      setVideos((data.videos || []).map((video: ApiVideo) => mapApiVideo(video)));
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to load videos."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      // This endpoint requires the Courses API to be registered in your backend.
      const response = await fetch(`${API_URL}/admin/courses`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load courses.");
      }

      const courseRows = data.courses || data;
      setCourses(
        courseRows.map((course: { id: number; title: string }) => ({
          id: course.id,
          title: course.title,
        }))
      );
    } catch (error) {
      console.error("Courses could not be loaded:", error);
      setCourses([]);
    }
  }, []);

  useEffect(() => {
    void fetchVideos();
    void fetchCourses();
  }, [fetchVideos, fetchCourses]);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const searchValue = search.toLowerCase();
      const matchesSearch =
        video.title.toLowerCase().includes(searchValue) ||
        video.course.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || video.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [videos, search, statusFilter]);

  const handleVideoInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setVideoForm((previous) => ({
      ...previous,
      [name]: value,
    }));
    setFormError("");
  };

  const resetModal = () => {
    setIsModalOpen(false);
    setEditingVideoId(null);
    setVideoForm(emptyVideoForm);
    setSelectedFile(null);
    setFormError("");
  };

  const openAddModal = () => {
    setEditingVideoId(null);
    setVideoForm(emptyVideoForm);
    setSelectedFile(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (video: CourseVideo) => {
    setEditingVideoId(video.id);
    setSelectedFile(null);
    setVideoForm({
      title: video.title,
      courseId: String(video.courseId),
      description: video.description,
      videoType: video.videoType,
      videoUrl: video.videoType === "upload" ? "" : video.videoUrl,
      duration: video.duration === "—" ? "" : video.duration,
      lessonOrder: String(video.lessonOrder),
      thumbnailUrl: video.thumbnailUrl,
      status: video.status,
      isFreePreview: video.isFreePreview,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setFormError("");
  };

  const handleSubmitVideo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const token = getToken();
    if (!token) {
      setFormError("Your session has expired. Please log in again.");
      return;
    }

    if (!videoForm.courseId) {
      setFormError("Please select a course.");
      return;
    }

    if (videoForm.videoType === "upload") {
      if (!editingVideoId && !selectedFile) {
        setFormError("Please select a video file.");
        return;
      }
      if (selectedFile && selectedFile.size > 500 * 1024 * 1024) {
        setFormError("Video file must be 500 MB or smaller.");
        return;
      }
      if (
        selectedFile &&
        !["video/mp4", "video/webm", "video/quicktime"].includes(
          selectedFile.type
        )
      ) {
        setFormError("Only MP4, WEBM and MOV video files are allowed.");
        return;
      }
    } else {
      if (!videoForm.videoUrl.trim()) {
        setFormError("Please enter a video URL.");
        return;
      }
    }

    const formData = new FormData();
    formData.append("course_id", videoForm.courseId);
    formData.append("title", videoForm.title.trim());
    formData.append("description", videoForm.description.trim());
    // For an existing uploaded video, omit video_type when no replacement
    // file is selected. The current backend update controller otherwise treats
    // video_type=upload as a request to switch to an external URL.
    if (
      videoForm.videoType !== "upload" ||
      !editingVideoId ||
      selectedFile
    ) {
      formData.append("video_type", videoForm.videoType);
    }
    formData.append("duration", videoForm.duration.trim());
    formData.append("lesson_order", videoForm.lessonOrder);
    formData.append("thumbnail_url", videoForm.thumbnailUrl.trim());
    formData.append("status", videoForm.status.toLowerCase());
    formData.append("is_free_preview", String(videoForm.isFreePreview));

    if (videoForm.videoType === "upload") {
      if (selectedFile) {
        formData.append("video", selectedFile);
      }
      // When editing an existing uploaded video without selecting a new file,
      // the backend keeps the existing video_url.
    } else {
      formData.append("video_url", videoForm.videoUrl.trim());
    }

    try {
      setIsSubmitting(true);

      const isEditing = editingVideoId !== null;
      const endpoint = isEditing
        ? `${API_URL}/admin/videos/${editingVideoId}`
        : `${API_URL}/admin/videos`;

      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save video.");
      }

      resetModal();
      setSuccessMessage(
        isEditing
          ? "Video updated successfully."
          : "Video added successfully."
      );
      await fetchVideos();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to save video."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this video?")) {
      return;
    }

    const token = getToken();
    if (!token) {
      setPageError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setPageError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/admin/videos/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete video.");
      }

      setSuccessMessage("Video deleted successfully.");
      await fetchVideos();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Unable to delete video."
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Videos</h1>
          <p>Manage video lessons for your courses.</p>
        </div>

        <button
          className="admin-primary-button"
          type="button"
          onClick={openAddModal}
          disabled={courses.length === -1}
          title={
            courses.length === 0
              ? "Courses are unavailable. Configure the Courses API first."
              : "Add a new video"
          }
        >
          <Plus size={18} />
          Add New Video
        </button>
      </div>

      {pageError && <div className="video-form-error">{pageError}</div>}
      {successMessage && (
        <div className="video-success-message">{successMessage}</div>
      )}

      <div className="admin-summary-grid">
        <div className="admin-summary-card">
          <div className="admin-summary-icon blue">
            <Video size={22} />
          </div>
          <div>
            <span>Total Videos</span>
            <h2>{videos.length}</h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon green">
            <PlayCircle size={22} />
          </div>
          <div>
            <span>Published Videos</span>
            <h2>{videos.filter((video) => video.status === "Published").length}</h2>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Draft Videos</span>
            <h2>{videos.filter((video) => video.status === "Draft").length}</h2>
          </div>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>All Videos</h2>
            <p>View videos uploaded to your courses.</p>
          </div>

          <div className="admin-table-filters">
            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search videos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter videos by status"
            >
              <option value="All">All Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Video Title</th>
                <th>Course</th>
                <th>Duration</th>
                <th>Uploaded Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    Loading videos...
                  </td>
                </tr>
              ) : filteredVideos.length > 0 ? (
                filteredVideos.map((video) => (
                  <tr key={video.id}>
                    <td>
                      <div className="admin-video-info">
                        <div className="admin-video-icon">
                          <PlayCircle size={21} />
                        </div>
                        <strong>{video.title}</strong>
                      </div>
                    </td>
                    <td>{video.course}</td>
                    <td>{video.duration}</td>
                    <td>{video.uploadedDate}</td>
                    <td>
                      <span
                        className={`admin-status ${
                          video.status === "Published" ? "success" : "warning"
                        }`}
                      >
                        {video.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-action-buttons">
                        <button
                          type="button"
                          title="Edit video"
                          aria-label="Edit video"
                          onClick={() => openEditModal(video)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          title="Delete video"
                          aria-label="Delete video"
                          onClick={() => void handleDelete(video.id)}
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
                    No videos found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-table-footer">
          Showing {filteredVideos.length} of {videos.length} videos
        </div>
      </div>

      {isModalOpen && (
        <div className="video-modal-overlay" onClick={resetModal}>
          <div className="video-modal" onClick={(e) => e.stopPropagation()}>
            <div className="video-modal-header">
              <div>
                <h2>{editingVideoId ? "Edit Video" : "Add New Video"}</h2>
                <p>
                  {editingVideoId
                    ? "Update the details of this video lesson."
                    : "Add a new lesson to one of your courses."}
                </p>
              </div>

              <button
                type="button"
                className="video-modal-close"
                onClick={resetModal}
                aria-label="Close popup"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitVideo}>
              <div className="video-modal-body">
                {formError && (
                  <div className="video-form-error">{formError}</div>
                )}

                <div className="video-form-group">
                  <label htmlFor="video-title">Video Title *</label>
                  <input
                    id="video-title"
                    type="text"
                    name="title"
                    placeholder="Enter video title"
                    value={videoForm.title}
                    onChange={handleVideoInputChange}
                    required
                  />
                </div>

                <div className="video-form-group">
                  <label htmlFor="video-course">Select Course *</label>
                  <select
                    id="video-course"
                    name="courseId"
                    value={videoForm.courseId}
                    onChange={handleVideoInputChange}
                    required
                  >
                    <option value="">Choose a course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  {courses.length === 0 && (
                    <small>
                      No courses are available. The GET /api/admin/courses
                      endpoint must be implemented before adding videos.
                    </small>
                  )}
                </div>

                <div className="video-form-group">
                  <label htmlFor="video-description">Video Description</label>
                  <textarea
                    id="video-description"
                    name="description"
                    placeholder="Enter video description"
                    rows={3}
                    value={videoForm.description}
                    onChange={handleVideoInputChange}
                  />
                </div>

                <div className="video-form-group">
                  <label htmlFor="video-type">Video Source *</label>
                  <select
                    id="video-type"
                    name="videoType"
                    value={videoForm.videoType}
                    onChange={(e) => {
                      handleVideoInputChange(e);
                      setSelectedFile(null);
                    }}
                  >
                    <option value="upload">Upload Video File</option>
                    <option value="youtube">YouTube URL</option>
                    <option value="vimeo">Vimeo URL</option>
                  </select>
                </div>

                {videoForm.videoType === "upload" ? (
                  <div className="video-form-group">
                    <label htmlFor="video-file">
                      {editingVideoId
                        ? "Replace Video File (optional)"
                        : "Choose Video File *"}
                    </label>
                    <input
                      id="video-file"
                      type="file"
                      accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                      onChange={handleFileChange}
                      required={!editingVideoId}
                    />
                    <small>
                      Supported formats: MP4, WEBM, MOV. Maximum size: 500 MB.
                      {editingVideoId &&
                        " Leave empty to keep the current uploaded file."}
                    </small>
                    {selectedFile && (
                      <small>Selected: {selectedFile.name}</small>
                    )}
                  </div>
                ) : (
                  <div className="video-form-group">
                    <label htmlFor="video-url">
                      {videoForm.videoType === "youtube"
                        ? "YouTube URL *"
                        : "Vimeo URL *"}
                    </label>
                    <input
                      id="video-url"
                      type="url"
                      name="videoUrl"
                      placeholder={
                        videoForm.videoType === "youtube"
                          ? "https://www.youtube.com/watch?v=..."
                          : "https://vimeo.com/..."
                      }
                      value={videoForm.videoUrl}
                      onChange={handleVideoInputChange}
                      required
                    />
                  </div>
                )}

                <div className="video-form-row">
                  <div className="video-form-group">
                    <label htmlFor="video-duration">Duration *</label>
                    <input
                      id="video-duration"
                      type="text"
                      name="duration"
                      placeholder="e.g. 15:30"
                      value={videoForm.duration}
                      onChange={handleVideoInputChange}
                      pattern="([0-9]{1,3}:[0-5][0-9]|[0-9]{1,2}:[0-5][0-9]:[0-5][0-9])"
                      title="Use MM:SS or HH:MM:SS format."
                      required
                    />
                  </div>

                  <div className="video-form-group">
                    <label htmlFor="lesson-order">Lesson Order *</label>
                    <input
                      id="lesson-order"
                      type="number"
                      name="lessonOrder"
                      min="1"
                      value={videoForm.lessonOrder}
                      onChange={handleVideoInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="video-form-group">
                  <label htmlFor="thumbnail-url">Thumbnail Image URL</label>
                  <input
                    id="thumbnail-url"
                    type="url"
                    name="thumbnailUrl"
                    placeholder="Enter thumbnail image URL (optional)"
                    value={videoForm.thumbnailUrl}
                    onChange={handleVideoInputChange}
                  />
                </div>

                <div className="video-form-group">
                  <label htmlFor="video-status">Video Status</label>
                  <select
                    id="video-status"
                    name="status"
                    value={videoForm.status}
                    onChange={handleVideoInputChange}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <label className="video-preview-checkbox">
                  <input
                    type="checkbox"
                    checked={videoForm.isFreePreview}
                    onChange={(e) =>
                      setVideoForm((previous) => ({
                        ...previous,
                        isFreePreview: e.target.checked,
                      }))
                    }
                  />
                  <span>
                    Allow students to watch this video as a free preview
                  </span>
                </label>
              </div>

              <div className="video-modal-footer">
                <button
                  type="button"
                  className="video-cancel-button"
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
                  {isSubmitting ? (
                    "Saving..."
                  ) : editingVideoId ? (
                    <>
                      <Pencil size={17} />
                      Update Video
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      Add Video
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Videos;