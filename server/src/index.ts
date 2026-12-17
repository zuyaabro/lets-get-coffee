import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import argon2 from "argon2";
import { DatabaseError } from "pg";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import upload from "./upload.js";
import multer from "multer";
import cloudinary from "./cloudinary.js";
import { fileTypeFromBuffer } from "file-type";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SESSION_SECRET;
const clientUrl = process.env.CLIENT_URL;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientDistPath = path.resolve(__dirname, "../../client/dist");

if (!clientUrl) {
  throw new Error("CLIENT_URL is missing");
}

if (isProduction) {
  app.set("trust proxy", 1);
}

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET must be at least 32 characters long");
}

const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
  pool: pool,
  createTableIfMissing: true,
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com"],
      },
    },
  }),
);

app.use(
  session({
    store: sessionStore,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  }),
);

app.use(express.json());

app.use((req, res, next) => {
  const writeMethods = ["POST", "PATCH", "PUT", "DELETE"];

  if (writeMethods.includes(req.method)) {
    const origin = req.headers.origin;

    if (!origin || origin !== clientUrl) {
      return res.status(403).json({
        error: "Request origin is not allowed",
      });
    }
  }

  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many attempts. Please try again in 15 minutes.",
  },
});

const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many searches. Please try again later.",
  },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again later.",
  },
});

app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from the coffee blog backend!" });
});

app.get("/api/cafes/search", searchLimiter, async (req, res) => {
  const { q, city } = req.query;

  if (typeof q !== "string" || !q.trim()) {
    return res.status(400).json({
      error: "A cafe search term is required",
    });
  }

  if (typeof city !== "string" || !city.trim()) {
    return res.status(400).json({
      error: "A valid city is required",
    });
  }

  const searchTerm = q.trim();
  const cleanCity = city.trim();

  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Cafe search is not configured",
    });
  }

  const geocodingUrl = new URL("https://api.geoapify.com/v1/geocode/search");

  geocodingUrl.searchParams.set("text", cleanCity);
  geocodingUrl.searchParams.set("type", "city");
  geocodingUrl.searchParams.set("bias", "countrycode:none");
  geocodingUrl.searchParams.set("apiKey", apiKey);

  const geoapifyUrl = new URL("https://api.geoapify.com/v2/places");

  geoapifyUrl.searchParams.set("categories", "catering");
  geoapifyUrl.searchParams.set("name", searchTerm);
  geoapifyUrl.searchParams.set("limit", "20");

  geoapifyUrl.searchParams.set("apiKey", apiKey);

  try {
    const geoResponse = await fetch(geocodingUrl);

    if (!geoResponse.ok) {
      return res.status(502).json({
        error: "Unable to find the city right now",
      });
    }

    const geoData = await geoResponse.json();

    if (!Array.isArray(geoData.features) || geoData.features.length === 0) {
      return res.status(404).json({
        error: "City not found. Please try another city.",
      });
    }

    const { lat, lon } = geoData.features[0].properties;

    console.log("Search location:", {
      city: cleanCity,
      lat,
      lon,
      formatted: geoData.features[0].properties.formatted,
    });

    if (
      typeof lat !== "number" ||
      typeof lon !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return res.status(502).json({
        error: "Invalid coordinates returned for this city",
      });
    }

    geoapifyUrl.searchParams.set("filter", `circle:${lon},${lat},25000`);

    const response = await fetch(geoapifyUrl);

    if (!response.ok) {
      return res.status(502).json({
        error: "Unable to search cafes right now",
      });
    }

    const data = await response.json();

    const features = data.features;

    if (!Array.isArray(features)) {
      return res.status(502).json({
        error: "Invalid response from cafe search service",
      });
    }

    const cafes = features.map(
      (feature: {
        properties: {
          name?: string;
          city?: string;
          formatted?: string;
          place_id?: string;
        };
      }) => {
        return {
          name: feature.properties.name,
          city: feature.properties.city,
          address: feature.properties.formatted,
          placeId: feature.properties.place_id,
        };
      },
    );

    const validCafes = cafes.filter(
      (cafe) =>
        typeof cafe.name === "string" &&
        cafe.name.trim().length > 0 &&
        typeof cafe.city === "string" &&
        cafe.city.trim().length > 0 &&
        typeof cafe.placeId === "string" &&
        cafe.placeId.trim().length > 0,
    );

    console.log("Search results:", {
      searchTerm,
      rawResults: features.length,
      validResults: validCafes.length,
    });
    return res.status(200).json(validCafes);
  } catch (error) {
    console.error("Geoapify search failed:", error);

    return res.status(502).json({
      error: "Unable to search cafes right now",
    });
  }
});

app.post("/api/cafes", writeLimiter, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "You must be logged in to add a café",
    });
  }

  const { name, city, address, placeId } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof city !== "string" ||
    !city.trim() ||
    typeof placeId !== "string" ||
    !placeId.trim()
  ) {
    return res.status(400).json({
      error: "Valid café name, city, and place ID are required",
    });
  }

  if (address !== undefined && typeof address !== "string") {
    return res.status(400).json({
      error: "Café address must be a string",
    });
  }

  const cleanName = name.trim();
  const cleanCity = city.trim();
  const cleanPlaceId = placeId.trim();
  const cleanAddress = address?.trim() || null;

  try {
    const existingCafe = await pool.query(
      "SELECT id FROM cafes WHERE geoapify_place_id = $1",
      [cleanPlaceId],
    );

    if (existingCafe.rows.length > 0) {
      return res.status(200).json({
        id: existingCafe.rows[0].id,
        alreadyExists: true,
      });
    }

    const newCafe = await pool.query(
      `INSERT INTO cafes (name, city, address, geoapify_place_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id`,
      [cleanName, cleanCity, cleanAddress, cleanPlaceId],
    );

    return res.status(201).json({
      id: newCafe.rows[0].id,
      alreadyExists: false,
    });
  } catch (error) {
    if (
      error !== null &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    ) {
      return res.status(409).json({
        error: "This café already exists",
      });
    }
    console.error("Error checking existing cafe:", error);
    return res.status(500).json({
      error: "Unable to add cafe right now",
    });
  }
});

function normalizeAddress(address: string): string {
  return address
    .toLowerCase()
    .replace(/[.,]/g, "")
    .replace(/\bstreet\b/g, "st")
    .replace(/\bavenue\b/g, "ave")
    .replace(/\broad\b/g, "rd")
    .replace(/\bboulevard\b/g, "blvd")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeCity(city: string): string {
  const normalized = city.toLowerCase().trim().replace(/\s+/g, " ");

  if (normalized === "new york city" || normalized === "nyc") {
    return "new york";
  }

  return normalized;
}

function normalizeStreet(address: string): string {
  const street = address.split(",")[0] ?? "";
  return normalizeAddress(street);
}

app.post("/api/cafes/manual", writeLimiter, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "You must be logged in to add a café",
    });
  }

  const { name, city, address } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof city !== "string" ||
    !city.trim() ||
    typeof address !== "string" ||
    !address.trim()
  ) {
    return res.status(400).json({
      error: "Café name, city, and address are required",
    });
  }

  const cleanName = name.trim();
  const cleanCity = city.trim();
  const cleanAddress = address.trim();

  if (
    cleanName.length > 255 ||
    cleanCity.length > 255 ||
    cleanAddress.length > 255
  ) {
    return res.status(400).json({
      error: "Name, city, and address must be 255 characters or less",
    });
  }

  const normalizedName = cleanName.toLowerCase();
  const normalizedCity = normalizeCity(cleanCity);
  const normalizedStreet = normalizeStreet(cleanAddress);

  try {
    const existingCafes = await pool.query(
      `SELECT id, name, city, address
   FROM cafes
   WHERE LOWER(name) = $1`,
      [normalizedName],
    );

    const duplicateCafe = existingCafes.rows.find(
      (cafe) =>
        normalizeCity(cafe.city) === normalizedCity &&
        normalizeStreet(cafe.address ?? "") === normalizedStreet,
    );

    if (duplicateCafe) {
      return res.status(200).json({
        id: duplicateCafe.id,
        alreadyExists: true,
      });
    }
    const newCafe = await pool.query(
      `INSERT INTO cafes (name, city, address)
   VALUES ($1, $2, $3)
   RETURNING id`,
      [cleanName, cleanCity, cleanAddress],
    );

    return res.status(201).json({
      id: newCafe.rows[0].id,
      alreadyExists: false,
    });
  } catch (error) {
    console.error("Error adding manual café:", error);

    return res.status(500).json({
      error: "Unable to add café right now",
    });
  }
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

app.post("/api/reviews", writeLimiter, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "You must be logged in to write a review",
    });
  }

  const { cafeId, rating, content, visitedAt } = req.body;

  if (!Number.isInteger(cafeId) || cafeId <= 0) {
    return res.status(400).json({
      error: "A valid cafe Id is required",
    });
  }

  if (
    typeof rating !== "number" ||
    rating < 1 ||
    rating > 10 ||
    !Number.isInteger(rating * 2)
  ) {
    return res.status(400).json({
      error: "Rating must be between 1 and 10 in 0.5 increments",
    });
  }

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      error: "A written review is required",
    });
  }

  if (typeof visitedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(visitedAt)) {
    return res.status(400).json({
      error: "Visited date must be in YYYY-MM-DD format",
    });
  }

  const [year, month, day] = visitedAt.split("-").map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return res.status(400).json({
      error: "Invalid visit date",
    });
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  //checking if user entered a real date
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return res.status(400).json({
      error: "Please enter a valid calendar date",
    });
  }

  const today = new Date();

  if (date > today) {
    return res.status(400).json({
      error: "Visit date cannot be in the future",
    });
  }

  const cleanContent = content.trim();

  try {
    const cafeResult = await pool.query("SELECT id FROM cafes WHERE id = $1", [
      cafeId,
    ]);

    if (cafeResult.rows.length === 0) {
      return res.status(404).json({
        error: "Café not found",
      });
    }

    const newReview = await pool.query(
      `INSERT INTO reviews (user_id, cafe_id, rating, content, visited_at)
   VALUES ($1, $2, $3, $4, $5)
   RETURNING *`,
      [req.session.userId, cafeId, rating, cleanContent, visitedAt],
    );

    return res.status(201).json(newReview.rows[0]);
  } catch (error) {
    console.error("Error creating cafe:", error);

    return res.status(500).json({
      error: "Unable to create review right now",
    });
  }
});

app.patch("/api/reviews/:id", writeLimiter, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "You must be logged in to edit a review",
    });
  }

  const { id } = req.params;
  const reviewId = Number(id);

  if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
    return res.status(400).json({
      error: "A valid review ID is required",
    });
  }

  const { rating, content, visitedAt } = req.body;

  if (typeof visitedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(visitedAt)) {
    return res.status(400).json({
      error: "Visited date must be in YYYY-MM-DD format",
    });
  }

  const [year, month, day] = visitedAt.split("-").map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return res.status(400).json({
      error: "Invalid visit date",
    });
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  //checking if user entered a real date
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return res.status(400).json({
      error: "Please enter a valid calendar date",
    });
  }

  const today = new Date();

  if (date > today) {
    return res.status(400).json({
      error: "Visit date cannot be in the future",
    });
  }

  if (typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({
      error: "A written review is required",
    });
  }

  if (
    typeof rating !== "number" ||
    rating < 1 ||
    rating > 10 ||
    !Number.isInteger(rating * 2)
  ) {
    return res.status(400).json({
      error: "Rating must be a valid number between 1 and 10 in 0.5 increments",
    });
  }

  const cleanContent = content.trim();

  try {
    const result = await pool.query("SELECT * FROM reviews WHERE id = $1", [
      reviewId,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Review not found",
      });
    }
    if (result.rows[0].user_id !== req.session.userId) {
      return res.status(403).json({
        error: "You can only edit your own reviews",
      });
    }

    const updatedReview = await pool.query(
      "UPDATE reviews SET rating = $1, content = $2, visited_at = $3, updated_at = NOW() WHERE id= $4 RETURNING *",
      [rating, cleanContent, visitedAt, reviewId],
    );

    return res.status(200).json(updatedReview.rows[0]);
  } catch (error) {
    console.error("Error fetching the review:", error);
    return res.status(500).json({
      error: "Unable to retrieve review right now",
    });
  }
});

app.delete("/api/reviews/:id", writeLimiter, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "You must be logged in to delete a review",
    });
  }

  const { id } = req.params;
  const reviewId = Number(id);

  if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
    return res.status(400).json({
      error: "A valid review ID is required",
    });
  }

  try {
    const result = await pool.query(
      "SELECT id, user_id FROM reviews WHERE id = $1",
      [reviewId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Review not found",
      });
    }

    if (result.rows[0].user_id !== req.session.userId) {
      return res.status(403).json({
        error: "You can only delete your own reviews",
      });
    }

    const photosResult = await pool.query(
      "SELECT cloudinary_public_id FROM review_photos WHERE review_id = $1",
      [reviewId],
    );

    const deletedReview = await pool.query(
      `DELETE FROM reviews
   WHERE id = $1 AND user_id = $2
   RETURNING id`,
      [reviewId, req.session.userId],
    );

    if (deletedReview.rows.length === 0) {
      return res.status(404).json({
        error: "Review not found",
      });
    }

    for (const photo of photosResult.rows) {
      if (photo.cloudinary_public_id) {
        try {
          await cloudinary.uploader.destroy(photo.cloudinary_public_id, {
            invalidate: true,
          });
        } catch (cleanupError) {
          console.error("Failed to delete Cloudinary photo:", cleanupError);
        }
      }
    }

    return res.status(200).json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting review:", error);

    return res.status(500).json({
      error: "Unable to delete review right now",
    });
  }
});

app.get("/api/cafes/:id/reviews", async (req, res) => {
  const { id } = req.params;
  const cafeId = Number(id);

  if (!Number.isSafeInteger(cafeId) || cafeId <= 0) {
    return res.status(400).json({
      error: "A valid café ID is required",
    });
  }

  try {
    const cafeResult = await pool.query("SELECT id FROM cafes WHERE id = $1", [
      cafeId,
    ]);

    if (cafeResult.rows.length === 0) {
      return res.status(404).json({
        error: "Café not found",
      });
    }
    const result = await pool.query(
      `SELECT
     reviews.*,
     users.username,
     COALESCE(
  (
    SELECT json_agg(
      json_build_object(
        'id', review_photos.id,
        'image_url', review_photos.image_url
      )
      ORDER BY review_photos.id
    )
    FROM review_photos
    WHERE review_photos.review_id = reviews.id
    ),
    '[]'::json
  ) AS photos
    FROM reviews
    JOIN users ON reviews.user_id = users.id
    WHERE reviews.cafe_id = $1
    ORDER BY reviews.created_at DESC`,
      [cafeId],
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return res.status(500).json({
      error: "Unable to fetch reviews right now",
    });
  }
});

app.post(
  "/api/reviews/:id/photos",
  writeLimiter,
  async (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "You must be logged in to upload review photos",
      });
    }

    const { id } = req.params;

    const reviewId = Number(id);

    if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        error: "A valid review is required",
      });
    }

    try {
      const result = await pool.query("SELECT * FROM reviews WHERE id = $1", [
        reviewId,
      ]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "No review found",
        });
      }

      if (result.rows[0].user_id !== req.session.userId) {
        return res.status(403).json({
          error: "You can only upload photos to your own reviews",
        });
      }

      next();
    } catch (error) {
      console.error("Error retrieving review:", error);

      return res.status(500).json({
        error: "Unable to retrieve review right now",
      });
    }
  },
  upload.array("images", 2),
  async (req, res) => {
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        error: "Please upload at least 1 photo",
      });
    }

    const reviewId = Number(req.params.id);

    const uploadedPublicIds: string[] = [];

    try {
      const savedPhotos = [];

      const photoCountResult = await pool.query(
        "SELECT COUNT(*) FROM review_photos WHERE review_id = $1",
        [reviewId],
      );

      const existingPhotoCount = Number(photoCountResult.rows[0].count);

      if (existingPhotoCount + req.files.length > 2) {
        return res.status(400).json({
          error: "A review can have a maximum of 2 photos",
        });
      }

      for (const file of req.files) {
        const detectedType = await fileTypeFromBuffer(file.buffer);

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
          return res.status(400).json({
            error: "Invalid image. Only JPEG, PNG, and WebP are allowed.",
          });
        }
      }

      for (const file of req.files) {
        const imageBuffer = file.buffer;

        const uploadResult = await new Promise<{
          secure_url: string;
          public_id: string;
        }>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "coffee-blog/review-photos" },
            (error, result) => {
              if (error) {
                return reject(error);
              }

              if (!result) {
                return reject(new Error("Cloudinary returned no result"));
              }

              resolve({
                secure_url: result.secure_url,
                public_id: result.public_id,
              });
            },
          );

          uploadStream.end(imageBuffer);
        });

        uploadedPublicIds.push(uploadResult.public_id);

        const savedPhoto = await pool.query(
          `INSERT INTO review_photos
          (review_id, image_url, cloudinary_public_id)
          VALUES ($1, $2, $3)
          RETURNING *`,
          [reviewId, uploadResult.secure_url, uploadResult.public_id],
        );

        savedPhotos.push(savedPhoto.rows[0]);
      }

      return res.status(201).json(savedPhotos);
    } catch (error) {
      console.error("Error processing review photos:", error);

      for (const publicId of uploadedPublicIds) {
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (cleanupError) {
          console.error("Failed to clean up Cloudinary photo:", cleanupError);
        }
      }

      return res.status(500).json({
        error: "Unable to process review photos",
      });
    }
  },
);

app.post("/api/auth/signup", authLimiter, async (req, res) => {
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

app.post("/api/auth/login", authLimiter, async (req, res) => {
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

app.patch("/api/users/:id", writeLimiter, async (req, res) => {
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

app.patch(
  "/api/users/:id/profile-picture",
  writeLimiter,
  (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "You must be logged in to update your profile picture",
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
        error: "You can only update your own profile picture",
      });
    }

    next();
  },
  upload.single("image"),
  async (req, res) => {
    let uploadedPublicId: string | null = null;
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a profile picture",
      });
    }
    try {
      const detectedType = await fileTypeFromBuffer(req.file.buffer);

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
        return res.status(400).json({
          error: "Invalid image. Only JPEG, PNG, and WebP are allowed.",
        });
      }

      const existingUser = await pool.query(
        "SELECT profile_picture_url, profile_picture_public_id FROM users WHERE id = $1",
        [Number(req.params.id)],
      );

      if (existingUser.rows.length === 0) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const oldPublicId = existingUser.rows[0].profile_picture_public_id;

      const imageBuffer = req.file.buffer;

      const uploadResult = await new Promise<{
        secure_url: string;
        public_id: string;
      }>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "coffee-blog/profile-pictures" },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(new Error("Cloudinary returned no result"));
            }

            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          },
        );

        uploadStream.end(imageBuffer);
      });

      uploadedPublicId = uploadResult.public_id;
      const imageUrl = uploadResult.secure_url;

      const { id } = req.params;
      const userId = Number(id);

      const result = await pool.query(
        `UPDATE users SET profile_picture_url = $1, profile_picture_public_id = $2 WHERE id = $3 RETURNING id, username, bio, profile_picture_url, created_at`,
        [imageUrl, uploadResult.public_id, userId],
      );

      if (result.rows.length === 0) {
        if (uploadedPublicId) {
          await cloudinary.uploader.destroy(uploadedPublicId);
          uploadedPublicId = null;
        }
        return res.status(404).json({
          error: "User not found",
        });
      }

      uploadedPublicId = null;

      if (oldPublicId && oldPublicId !== uploadResult.public_id) {
        try {
          await cloudinary.uploader.destroy(oldPublicId);
        } catch (cleanupError) {
          console.error(
            "Failed to delete previous profile picture:",
            cleanupError,
          );
        }
      }
      return res.status(200).json(result.rows[0]);
    } catch (error) {
      if (uploadedPublicId) {
        try {
          await cloudinary.uploader.destroy(uploadedPublicId);
        } catch (cleanupError) {
          console.error("Failed to clean up Cloudinary image:", cleanupError);
        }
      }
      console.error("Error processing profile picture:", error);

      return res.status(500).json({
        error: "Failed to process profile picture",
      });
    }
  },
);

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          error: "Profile pictures must be 5 MB or smaller",
        });
      }
    }

    if (
      error instanceof Error &&
      error.message ===
        "Invalid file type. Only JPEG, PNG, and WEBP are allowed."
    ) {
      return res.status(400).json({
        error: error.message,
      });
    }

    next(error);
  },
);

if (isProduction) {
  app.use(express.static(clientDistPath));

  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
