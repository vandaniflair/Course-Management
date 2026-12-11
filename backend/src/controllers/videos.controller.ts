
import { Response } from "express";
import { unlink } from "fs/promises";
import path from "path";

import pool from "../config/database";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

// Allowed video statuses
const allowedStatuses = ["draft", "published"];

// Validate positive integer values
const isPositiveInteger = (value: unknown): boolean => {
  return (
    Number.isInteger(Number(value)) &&
    Number(value) > 0
  );
};

// Validate video duration: MM:SS or HH:MM:SS
const isValidDuration = (value: string): boolean => {
  return /^(\d{1,3}:[0-5]\d|\d{1,2}:[0-5]\d:[0-5]\d)$/.test(value);
};

// Validate YouTube and Vimeo URLs
const isValidVideoUrl = (
  videoType: string,
  videoUrl: string
): boolean => {
  try {
    const parsedUrl = new URL(videoUrl);

    if (parsedUrl.protocol !== "https:") {
      return false;
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    if (videoType === "youtube") {
      return (
        hostname === "youtube.com" ||
        hostname.endsWith(".youtube.com") ||
        hostname === "youtu.be"
      );
    }

    if (videoType === "vimeo") {
      return (
        hostname === "vimeo.com" ||
        hostname.endsWith(".vimeo.com")
      );
    }

    return false;
  } catch {
    return false;
  }
};

// Delete an uploaded video file safely
const deleteUploadedFile = async (
  videoUrl: string | null | undefined
): Promise<void> => {
  if (!videoUrl || !videoUrl.startsWith("/uploads/videos/")) {
    return;
  }

  const filename = path.basename(videoUrl);
  const filePath = path.resolve(
    __dirname,
    "../../uploads/videos",
    filename
  );

  try {
    await unlink(filePath);
  } catch (error: any) {
    if (error.code !== "ENOENT") {
      console.error("Unable to delete video file:", error);
    }
  }
};

// Convert Multer file to its public URL
const getUploadedVideoUrl = (filename: string): string => {
  return `/uploads/videos/${filename}`;
};

/**
 * ADD VIDEO
 * POST /api/admin/videos
 */
export const addVideo = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      course_id,
      title,
      description,
      video_type,
      video_url,
      duration,
      lesson_order,
      thumbnail_url,
      status = "draft",
      is_free_preview = false,
    } = req.body;

    // Required field validation
    if (!isPositiveInteger(course_id)) {
      res.status(400).json({
        message: "Please select a valid course.",
      });
      return;
    }

    if (!title || !String(title).trim()) {
      res.status(400).json({
        message: "Video title is required.",
      });
      return;
    }

    if (!["upload", "youtube", "vimeo"].includes(video_type)) {
      res.status(400).json({
        message: "Invalid video type.",
      });
      return;
    }

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        message: "Status must be draft or published.",
      });
      return;
    }

    if (
      duration &&
      !isValidDuration(String(duration))
    ) {
      res.status(400).json({
        message: "Duration must be MM:SS or HH:MM:SS.",
      });
      return;
    }

    if (
      lesson_order !== undefined &&
      !isPositiveInteger(lesson_order)
    ) {
      res.status(400).json({
        message: "Lesson order must be a positive integer.",
      });
      return;
    }

    // Uploaded file or external video URL
    let finalVideoUrl = "";

    if (video_type === "upload") {
      if (!req.file) {
        res.status(400).json({
          message: "Please upload a video file.",
        });
        return;
      }

      finalVideoUrl = getUploadedVideoUrl(req.file.filename);
    } else {
      if (req.file) {
        res.status(400).json({
          message: "Do not upload a file when using a video URL.",
        });
        return;
      }

      if (!video_url || !isValidVideoUrl(video_type, video_url)) {
        res.status(400).json({
          message: "Please provide a valid YouTube or Vimeo HTTPS URL.",
        });
        return;
      }

      finalVideoUrl = video_url;
    }

    const result = await pool.query(
      `INSERT INTO videos (
        course_id,
        title,
        description,
        video_type,
        video_url,
        duration,
        lesson_order,
        thumbnail_url,
        status,
        is_free_preview
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        Number(course_id),
        String(title).trim(),
        description || null,
        video_type,
        finalVideoUrl,
        duration || null,
        lesson_order ? Number(lesson_order) : 1,
        thumbnail_url || null,
        status,
        is_free_preview === true || is_free_preview === "true",
      ]
    );

    res.status(201).json({
      message: "Video added successfully.",
      video: result.rows[0],
    });
  } catch (error: any) {
    // Remove newly uploaded file if database insertion fails
    if (req.file) {
      await deleteUploadedFile(getUploadedVideoUrl(req.file.filename));
    }

    console.error("Add video error:", error);

    if (error.code === "23503") {
      res.status(400).json({
        message: "The selected course does not exist.",
      });
      return;
    }

    res.status(500).json({
      message: "Failed to add video.",
    });
  }
};

/**
 * GET ALL VIDEOS
 * GET /api/admin/videos
 */
export const getAllVideos = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
        v.*,
        c.title AS course_title
      FROM videos v
      INNER JOIN courses c ON v.course_id = c.id
      ORDER BY v.course_id, v.lesson_order, v.created_at DESC`
    );

    res.status(200).json({
      message: "Videos retrieved successfully.",
      total: result.rows.length,
      videos: result.rows,
    });
  } catch (error) {
    console.error("Get videos error:", error);

    res.status(500).json({
      message: "Failed to retrieve videos.",
    });
  }
};

/**
 * GET VIDEO BY ID
 * GET /api/admin/videos/:id
 */
export const getVideoById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isPositiveInteger(id)) {
      res.status(400).json({
        message: "Invalid video ID.",
      });
      return;
    }

    const result = await pool.query(
      `SELECT
        v.*,
        c.title AS course_title
      FROM videos v
      INNER JOIN courses c ON v.course_id = c.id
      WHERE v.id = $1`,
      [Number(id)]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Video not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Video retrieved successfully.",
      video: result.rows[0],
    });
  } catch (error) {
    console.error("Get video error:", error);

    res.status(500).json({
      message: "Failed to retrieve video.",
    });
  }
};

/**
 * GET VIDEOS BY COURSE
 * GET /api/admin/courses/:courseId/videos
 */
export const getVideosByCourse = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params;

    if (!isPositiveInteger(courseId)) {
      res.status(400).json({
        message: "Invalid course ID.",
      });
      return;
    }

    const result = await pool.query(
      `SELECT *
       FROM videos
       WHERE course_id = $1
       ORDER BY lesson_order ASC, created_at ASC`,
      [Number(courseId)]
    );

    res.status(200).json({
      message: "Course videos retrieved successfully.",
      total: result.rows.length,
      videos: result.rows,
    });
  } catch (error) {
    console.error("Get course videos error:", error);

    res.status(500).json({
      message: "Failed to retrieve course videos.",
    });
  }
};

/**
 * UPDATE VIDEO
 * PUT /api/admin/videos/:id
 */
export const updateVideo = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  let newFileUrl: string | null = null;

  try {
    const { id } = req.params;

    if (!isPositiveInteger(id)) {
      res.status(400).json({
        message: "Invalid video ID.",
      });
      return;
    }

    const existingResult = await pool.query(
      "SELECT * FROM videos WHERE id = $1",
      [Number(id)]
    );

    if (existingResult.rows.length === 0) {
      res.status(404).json({
        message: "Video not found.",
      });
      return;
    }

    const existingVideo = existingResult.rows[0];

    const {
      course_id,
      title,
      description,
      video_type,
      video_url,
      duration,
      lesson_order,
      thumbnail_url,
      status,
      is_free_preview,
    } = req.body;

    if (
      course_id !== undefined &&
      !isPositiveInteger(course_id)
    ) {
      res.status(400).json({
        message: "Invalid course ID.",
      });
      return;
    }

    if (
      title !== undefined &&
      !String(title).trim()
    ) {
      res.status(400).json({
        message: "Video title cannot be empty.",
      });
      return;
    }

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      res.status(400).json({
        message: "Status must be draft or published.",
      });
      return;
    }

    if (
      duration !== undefined &&
      duration !== "" &&
      !isValidDuration(String(duration))
    ) {
      res.status(400).json({
        message: "Invalid video duration.",
      });
      return;
    }

    if (
      lesson_order !== undefined &&
      !isPositiveInteger(lesson_order)
    ) {
      res.status(400).json({
        message: "Lesson order must be a positive integer.",
      });
      return;
    }

    let finalVideoType = existingVideo.video_type;
    let finalVideoUrl = existingVideo.video_url;

    if (req.file) {
      if (video_type && video_type !== "upload") {
        res.status(400).json({
          message: "Uploaded files must use video type upload.",
        });
        return;
      }

      finalVideoType = "upload";
      newFileUrl = getUploadedVideoUrl(req.file.filename);
      finalVideoUrl = newFileUrl;
    } else if (video_url !== undefined || video_type !== undefined) {
      finalVideoType = video_type || existingVideo.video_type;

      if (!["youtube", "vimeo"].includes(finalVideoType)) {
        res.status(400).json({
          message: "Provide a new uploaded file or a YouTube/Vimeo URL.",
        });
        return;
      }

      if (
        !video_url ||
        !isValidVideoUrl(finalVideoType, video_url)
      ) {
        res.status(400).json({
          message: "Please provide a valid YouTube or Vimeo HTTPS URL.",
        });
        return;
      }

      finalVideoUrl = video_url;
    }

    const values: unknown[] = [];
    const updates: string[] = [];

    const addUpdate = (column: string, value: unknown) => {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    };

    if (course_id !== undefined) addUpdate("course_id", Number(course_id));
    if (title !== undefined) addUpdate("title", String(title).trim());
    if (description !== undefined) addUpdate("description", description || null);
    if (duration !== undefined) addUpdate("duration", duration || null);
    if (lesson_order !== undefined) addUpdate("lesson_order", Number(lesson_order));
    if (thumbnail_url !== undefined) addUpdate("thumbnail_url", thumbnail_url || null);
    if (status !== undefined) addUpdate("status", status);

    if (is_free_preview !== undefined) {
      addUpdate(
        "is_free_preview",
        is_free_preview === true || is_free_preview === "true"
      );
    }

    if (req.file || video_url !== undefined || video_type !== undefined) {
      addUpdate("video_type", finalVideoType);
      addUpdate("video_url", finalVideoUrl);
    }

    addUpdate("updated_at", new Date());

    values.push(Number(id));

    const result = await pool.query(
      `UPDATE videos
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    // Delete old uploaded file only after successful database update
    if (
      existingVideo.video_type === "upload" &&
      existingVideo.video_url !== finalVideoUrl
    ) {
      await deleteUploadedFile(existingVideo.video_url);
    }

    res.status(200).json({
      message: "Video updated successfully.",
      video: result.rows[0],
    });
  } catch (error: any) {
    // If update fails, remove the newly uploaded file
    if (newFileUrl) {
      await deleteUploadedFile(newFileUrl);
    }

    console.error("Update video error:", error);

    if (error.code === "23503") {
      res.status(400).json({
        message: "The selected course does not exist.",
      });
      return;
    }

    res.status(500).json({
      message: "Failed to update video.",
    });
  }
};

/**
 * DELETE VIDEO
 * DELETE /api/admin/videos/:id
 */
export const deleteVideo = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isPositiveInteger(id)) {
      res.status(400).json({
        message: "Invalid video ID.",
      });
      return;
    }

    const result = await pool.query(
      "DELETE FROM videos WHERE id = $1 RETURNING *",
      [Number(id)]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Video not found.",
      });
      return;
    }

    const deletedVideo = result.rows[0];

    if (deletedVideo.video_type === "upload") {
      await deleteUploadedFile(deletedVideo.video_url);
    }

    res.status(200).json({
      message: "Video deleted successfully.",
    });
  } catch (error) {
    console.error("Delete video error:", error);

    res.status(500).json({
      message: "Failed to delete video.",
    });
  }
};
