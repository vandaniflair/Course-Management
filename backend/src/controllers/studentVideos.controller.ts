
import { Request, Response } from "express";
import pool from "../config/database";
import path from "path";
import fs from "fs";

// GET /api/courses/:id/videos
// Only logged-in users can access this endpoint.
export const getStudentCourseVideos = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      res.status(400).json({
        message: "Invalid course ID",
      });
      return;
    }

    // Check whether the course exists.
    const courseResult = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      res.status(404).json({
        message: "Course not found",
      });
      return;
    }

    // Fetch only published lessons.
    const result = await pool.query(
      `SELECT
          id,
          course_id,
          title,
          description,
          video_type,
          video_url,
          duration,
          lesson_order,
          thumbnail_url,
          is_free_preview
       FROM videos
       WHERE course_id = $1
         AND status = 'published'
       ORDER BY lesson_order ASC, id ASC`,
      [courseId]
    );

    // Replace uploaded video paths with the protected file endpoint.
    const videos = result.rows.map((video) => {
      if (video.video_type === "upload") {
        const filename = path.basename(video.video_url);

        return {
          ...video,
          video_url: `/api/videos/file/${encodeURIComponent(filename)}`,
        };
      }

      return video;
    });

    res.status(200).json({
      message: "Course lessons fetched successfully",
      total: videos.length,
      videos,
    });
  } catch (error) {
    console.error("Get student course videos error:", error);

    res.status(500).json({
      message: "Failed to fetch course lessons",
    });
  }
};

// GET /api/videos/file/:filename
// Stream uploaded video files only to authenticated users.
export const streamStudentVideo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filename: string = String(req.params.filename);

    // Prevent directory traversal and path manipulation.
    if (
      !filename ||
      filename !== path.basename(filename) ||
      filename.includes("..")
    ) {
      res.status(400).json({
        message: "Invalid video filename",
      });
      return;
    }

    const videoPath = path.resolve(
      __dirname,
      "../../uploads/videos",
      filename
    );

    if (!fs.existsSync(videoPath) || !fs.statSync(videoPath).isFile()) {
      res.status(404).json({
        message: "Video file not found",
      });
      return;
    }

    res.sendFile(videoPath, (error) => {
      if (error && !res.headersSent) {
        console.error("Video streaming error:", error);
        res.status(500).json({
          message: "Unable to stream video",
        });
      }
    });
  } catch (error) {
    console.error("Stream student video error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Failed to stream video",
      });
    }
  }
};
