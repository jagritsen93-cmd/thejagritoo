
import express from "express";
import crypto from "crypto";
import freekeys from "freekeys";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const app = express();
const PORT = 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const recommendationsFile = path.join(__dirname, "recommendations.json");

app.use(express.json());
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

let adminToken = null;

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;

  if (!ADMIN_PASSWORD || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Incorrect password" });
  }

  adminToken = crypto.randomBytes(32).toString("hex");

  res.json({ success: true, token: adminToken });
});

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!adminToken || token !== adminToken) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
}



async function getTMDbKey() {
  const keys = await freekeys();

  if (!keys?.tmdb_key) {
    throw new Error("TMDb API key unavailable");
  }

  return keys.tmdb_key;
}


// Save visitor movie recommendations
app.post("/api/recommendations", (req, res) => {
  try {
    const { movieId, title, year, poster, recommendedBy, message } = req.body;

    if (!movieId || !title) {
      return res.status(400).json({ error: "Movie information is required" });
    }

    let recommendations = [];

    if (fs.existsSync(recommendationsFile)) {
      recommendations = JSON.parse(
        fs.readFileSync(recommendationsFile, "utf8")
      );
    }

    recommendations.push({
      id: Date.now().toString(),
      movieId,
      title,
      year: year || "",
      poster: poster || "",
      recommendedBy: recommendedBy || "Anonymous",
      message: message || "",
      date: new Date().toISOString(),
    });

    fs.writeFileSync(
      recommendationsFile,
      JSON.stringify(recommendations, null, 2)
    );

    res.json({ success: true, message: "Recommendation received!" });
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({ error: "Could not save recommendation" });
  }
});

// Get visitor recommendations
app.get("/api/recommendations", (req, res, next) => {
  console.log("ADMIN CHECK: Route reached");

  requireAdmin(req, res, () => {
    console.log("ADMIN CHECK: Authorized");

    try {
      if (!fs.existsSync(recommendationsFile)) {
        return res.json([]);
      }

      const recommendations = JSON.parse(
        fs.readFileSync(recommendationsFile, "utf8")
      );

      res.json(recommendations);
    } catch (error) {
      console.error("Could not load recommendations:", error);
      res.status(500).json({ error: "Could not load recommendations" });
    }
  });
});

// Search movies
app.get("/api/movies/search", async (req, res) => {
  try {
    const query = req.query.query?.trim();

    if (!query) {
      return res.status(400).json({ error: "Movie title is required" });
    }

    const apiKey = await getTMDbKey();

    const url = new URL("https://api.themoviedb.org/3/search/movie");
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("query", query);
    url.searchParams.set("include_adult", "false");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`TMDb search failed: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Movie search error:", error);
    res.status(500).json({ error: "Movie search failed" });
  }
});

// Get movie details
app.get("/api/movies/:id", async (req, res) => {
  try {
    const apiKey = await getTMDbKey();

    const url = new URL(
      `https://api.themoviedb.org/3/movie/${encodeURIComponent(req.params.id)}`
    );

    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`TMDb details failed: ${response.status}`);
    }

    const movie = await response.json();
    res.json(movie);
  } catch (error) {
    console.error("Movie details error:", error);
    res.status(500).json({ error: "Could not load movie details" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
