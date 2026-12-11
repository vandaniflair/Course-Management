
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { pool } from "../config/database";

dotenv.config();

async function createAdmin() {
  try {
    const fullName = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!fullName || !email || !password) {
      throw new Error(
        "Please provide ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env"
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must be at least 12 characters");
    }

    // Check whether this email already exists
    const existingUser = await pool.query(
      "SELECT id, role FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      console.log(
        `This email already exists with role: ${existingUser.rows[0].role}`
      );
      console.log("No account was changed.");
      return;
    }

    // Hash the admin password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin account
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role`,
      [fullName, email, hashedPassword, "admin"]
    );

    console.log("Admin account created successfully:");
    console.log(result.rows[0]);
  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createAdmin();
