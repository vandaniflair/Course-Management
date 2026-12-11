
import { Router, Request, Response } from "express";

import {
  authenticateToken,
  requireAdmin,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";
import { getUsers,getStudentById } from "../controllers/users.controller";

const router = Router();

// Protect every route in this file
router.use(authenticateToken);
router.use(requireAdmin);

// Admin dashboard test endpoint
router.get("/dashboard", (req: Request, res: Response) => {
  const user = (req as AuthenticatedRequest).user;

  res.json({
    message: "Welcome to the Admin Dashboard",
    admin: user,
  });
});

// Get all users
router.get("/users", getUsers);
router.get("/users/:id", getStudentById);

export default router;
