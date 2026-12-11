import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import adminRoutes from "./routes/admin.routes";
import { pool } from "./config/database";
import authRoutes from "./routes/auth.routes";
import path from "path";
import videosRoutes from "./routes/videos.routes";
import coursesRoutes from "./routes/courses.routes";
import publicCoursesRoutes from "./routes/publicCourses.routes";
import studentVideosRoutes from "./routes/studentVideos.routes";



dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "CourseHub API is running",
  });
});

// Database health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      message: "API and database are working",
    });
  } catch (error) {
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Serve uploaded videos

app.use(
  "/uploads/videos",
  express.static(path.resolve(__dirname, "../uploads/videos"))
);

app.use("/api/admin/courses", coursesRoutes);
// New video routes
app.use("/api/admin/videos", videosRoutes);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


// Public course APIs
app.use("/api/courses", publicCoursesRoutes);

// Login-protected student video APIs
app.use("/api", studentVideosRoutes);
