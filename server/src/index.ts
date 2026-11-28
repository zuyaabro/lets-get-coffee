import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import argon2 from "argon2";
import { DatabaseError } from "pg";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

const app = express();
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error("SESSION SECRET is missing");
}
const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
  pool: pool,
  createTableIfMissing: true,
});

app.use(
  session({
    store: sessionStore,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from the coffee blog backend!" });
});

app.get("/api/cafes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM cafes");

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching cafes:", error);
    res.status(500).json({ error: "Failed to fetch cafes" });
  }
});

app.get("/api/cafes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM cafes WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Cafe not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetch cafes:", error);
    res.status(500).json({ error: "Failed to fetch cafe" });
  }
});

const PORT = 3000;

app.post("/api/auth/signup", async (req, res) => {
  const { username, email, password } = req.body;

  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Username, email, and password are required",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: "Please enter a valid email address",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      error: "Password must be at least 8 characters long",
    });
  }

  if (username.trim().length < 3 || username.trim().length > 50) {
    return res.status(400).json({
      error: "Username must be between 3 and 50 characters",
    });
  }

  try {
    const passwordHash = await argon2.hash(password);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, username, email`,
      [username.trim(), email.trim(), passwordHash],
    );

    return res.status(201).json({
      message: "Account created successfully",
      user: result.rows[0],
    });
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") {
      return res.status(409).json({
        error: "Username or email already exists",
      });
    }
    console.error("Error during signup:", error);
    return res.status(500).json({
      error: "Something went wrong during signup",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Email and password are required",
    });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const isValidPassword = await argon2.verify(
      result.rows[0].password_hash,
      password,
    );

    if (!isValidPassword) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });

    req.session.userId = result.rows[0].id;

    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });

    return res.status(200).json({
      message: "Login successful!",
      user: {
        id: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
      },
    });
  } catch (error) {
    console.error("Error during login:", error);
    return res.status(500).json({
      error: "Something went wrong during login.",
    });
  }
});

app.get("/api/auth/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Not authenticated",
    });
  }

  return res.status(200).json({
    userId: req.session.userId,
  });
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        error: "Failed to log out",
      });
    }
    res.clearCookie("connect.sid");

    return res.status(200).json({
      message: "Logged out successfully",
    });
  });
});

app.get("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({
      error: "Invalid user ID",
    });
  }

  try {
    const result = await pool.query(
      "SELECT id, username, bio, profile_picture_url, created_at FROM users WHERE id = $1",
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

app.patch("/api/users/:id", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Not Authenticated",
    });
  }

  const { id } = req.params;
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({
      error: "Invalid user ID",
    });
  }

  if (userId !== req.session.userId) {
    return res.status(403).json({
      error: "You can only edit your own profile",
    });
  }

  const { bio } = req.body;

  if (typeof bio !== "string") {
    return res.status(400).json({
      error: "Bio must be a string",
    });
  }

  if (bio.length > 500) {
    return res.status(400).json({
      error: "Bio must be 500 characters or less",
    });
  }

  try {
    const result = await pool.query(
      "UPDATE users SET bio = $1 WHERE id = $2 RETURNING id, username, bio, profile_picture_url, created_at",
      [bio, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Error updating user profile:", error);
    return res.status(500).json({
      error: "Failed to update user profile",
    });
  }
});
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
