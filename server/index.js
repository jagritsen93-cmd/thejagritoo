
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

const dataDirectory = path.join(__dirname, "data");

fs.mkdirSync(dataDirectory, { recursive: true });

const recommendationsFile = path.join(__dirname, "recommendations.json");
const moviesFile = path.join(dataDirectory, "movies.json");
const videosFile = path.join(dataDirectory, "videos.json");
const statusFile = path.join(dataDirectory, "personal-status.json");
const musicFile = path.join(dataDirectory, "music.json");
const watchlistFile = path.join(dataDirectory, "watchlist.json");
const projectsFile = path.join(dataDirectory, "projects.json");

app.use(express.json({ limit: "20kb" }));

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// Admin sessions: token -> expiration time
const adminSessions = new Map();

const SESSION_DURATION = 8 * 60 * 60 * 1000;

// Basic login rate limiting
const loginAttempts = new Map();
const LOGIN_WINDOW = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;

const defaultStatus = {
  currentlyWatching: {
    title: "",
    year: "",
  },
  currentlyListening: {
    title: "",
    artist: "",
  },
  currentlyCreating: {
    title: "YouTube & projects",
    detail: "Making ideas come alive",
  },
};

// JSON helpers
function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;

    const data = JSON.parse(fs.readFileSync(file, "utf8"));

    return data ?? fallback;
  } catch (error) {
    console.error(`Could not read ${path.basename(file)}:`, error);
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function getMovies() {
  return readJson(moviesFile, []);
}

function getProjects() {
  return readJson(projectsFile, []);
}

// Only allow normal web links (blocks things like javascript: URLs)
function cleanUrl(value) {
  const text = String(value || "").trim().slice(0, 1000);
  if (!text) return "";

  try {
    const parsed = new URL(text);
    return ["http:", "https:"].includes(parsed.protocol)
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

function cleanThumbnail(value) {
  const text = String(value || "");
  return /^\/api\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(text)
    ? text
    : "";
}
function getWatchlist() {
  return readJson(watchlistFile, []);
}
function getVideos() {
  return readJson(videosFile, []);
}

function getMusic() {
  return readJson(musicFile, {
    songs: [],
    albums: [],
  });
}

function getStatus() {
  return {
    ...defaultStatus,
    ...readJson(statusFile, {}),
  };
}

function isValidId(id) {
  return typeof id === "string" && id.length > 0 && id.length <= 100;
}

// ADMIN AUTHENTICATION

app.post("/api/admin/login", (req, res) => {
  const ip = req.ip;
  const now = Date.now();

  const attempts = loginAttempts.get(ip) || {
    count: 0,
    startedAt: now,
  };

  if (now - attempts.startedAt > LOGIN_WINDOW) {
    attempts.count = 0;
    attempts.startedAt = now;
  }

  if (attempts.count >= MAX_LOGIN_ATTEMPTS) {
    return res.status(429).json({
      error: "Too many login attempts. Try again in 15 minutes.",
    });
  }

  const { password } = req.body || {};

  const suppliedPassword =
    typeof password === "string" ? Buffer.from(password) : Buffer.alloc(0);

  const actualPassword = Buffer.from(ADMIN_PASSWORD || "");

  const passwordMatches =
    actualPassword.length > 0 &&
    suppliedPassword.length === actualPassword.length &&
    crypto.timingSafeEqual(suppliedPassword, actualPassword);

  if (!passwordMatches) {
    attempts.count += 1;
    loginAttempts.set(ip, attempts);

    return res.status(401).json({
      error: "Incorrect password",
    });
  }

  loginAttempts.delete(ip);

  const token = crypto.randomBytes(32).toString("hex");

  adminSessions.set(token, now + SESSION_DURATION);

  res.json({
    success: true,
    token,
    expiresIn: SESSION_DURATION,
  });
});

function requireAdmin(req, res, next) {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);

  if (!match) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = match[1];
  const expiresAt = adminSessions.get(token);

  if (!expiresAt || Date.now() >= expiresAt) {
    adminSessions.delete(token);

    return res.status(401).json({
      error: "Session expired. Please log in again.",
    });
  }

  next();
}

app.post("/api/admin/logout", requireAdmin, (req, res) => {
  const token = req.headers.authorization.slice(7);

  adminSessions.delete(token);

  res.json({ success: true });
});

// TMDB

async function getTMDbKey() {
  const keys = await freekeys();

  if (!keys?.tmdb_key) {
    throw new Error("TMDb API key unavailable");
  }

  return keys.tmdb_key;
}

// PUBLIC CONTENT: READ ONLY

app.get("/api/content/movies", (req, res) => {
  res.json(getMovies());
});

app.get("/api/content/watchlist", (req, res) => {
  res.json(getWatchlist());
});

app.get("/api/content/videos", (req, res) => {
  res.json(getVideos());
});

app.get("/api/content/status", (req, res) => {
  res.json(getStatus());
});

app.get("/api/content/music", (req, res) => {

  res.json(getMusic());
});

// ADMIN WATCHLIST MANAGEMENT

app.post("/api/admin/watchlist", requireAdmin, (req, res) => {
  const body = req.body || {};

  if (
    typeof body.title !== "string" ||
    !body.title.trim()
  ) {
    return res.status(400).json({ error: "Movie title is required" });
  }

  const watchlist = getWatchlist();

  if (
    body.tmdbId &&
    watchlist.some(
      (item) => String(item.tmdbId) === String(body.tmdbId)
    )
  ) {
    return res.status(409).json({ error: "Movie already in Watchlist" });
  }

  const movie = {
    id: crypto.randomUUID(),
    tmdbId: body.tmdbId || null,
    title: body.title.trim().slice(0, 200),
    year: String(body.year || "").slice(0, 10),
    genre: String(body.genre || "").slice(0, 200),
    poster: String(body.poster || "").slice(0, 1000),
    tmdbRating: Number(body.tmdbRating) || 0,
    overview: String(body.overview || "").slice(0, 3000),
  };

  watchlist.unshift(movie);
  writeJson(watchlistFile, watchlist);

  res.status(201).json(movie);
});

app.delete("/api/admin/watchlist/:id", requireAdmin, (req, res) => {
  const watchlist = getWatchlist();

  const updated = watchlist.filter(
    (movie) => movie.id !== req.params.id
  );

  if (updated.length === watchlist.length) {
    return res.status(404).json({ error: "Movie not found" });
  }

  writeJson(watchlistFile, updated);

  res.json({ success: true });
});

// ADMIN MOVIE MANAGEMENT

app.post("/api/admin/movies", requireAdmin, (req, res) => {
  const body = req.body || {};

  if (typeof body.title !== "string" || !body.title.trim()) {
    return res.status(400).json({ error: "Movie title is required" });
  }

  const movie = {
    id: crypto.randomUUID(),
    tmdbId: body.tmdbId || null,
    title: body.title.trim().slice(0, 200),
    year: String(body.year || "").slice(0, 10),
    genre: String(body.genre || "").slice(0, 200),
    poster: String(body.poster || "").slice(0, 1000),
    rating: Number.isFinite(Number(body.rating))
      ? Math.min(10, Math.max(0, Number(body.rating)))
      : 8,
    tmdbRating: Number(body.tmdbRating) || 0,
    overview: String(body.overview || "").slice(0, 3000),
    review: String(body.review || "").slice(0, 5000),
    favorite: Boolean(body.favorite),
  };

  const movies = getMovies();

  if (
    movie.tmdbId &&
    movies.some((item) => String(item.tmdbId) === String(movie.tmdbId))
  ) {
    return res.status(409).json({ error: "Movie already exists" });
  }

  movies.unshift(movie);
  writeJson(moviesFile, movies);

  res.status(201).json(movie);
});

app.put("/api/admin/movies/:id", requireAdmin, (req, res) => {
  const movies = getMovies();
  const index = movies.findIndex((movie) => movie.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Movie not found" });
  }

  const body = req.body || {};
  const existing = movies[index];

  const updated = {
    ...existing,
    title:
      typeof body.title === "string"
        ? body.title.trim().slice(0, 200)
        : existing.title,
    year:
      body.year !== undefined
        ? String(body.year).slice(0, 10)
        : existing.year,
    genre:
      body.genre !== undefined
        ? String(body.genre).slice(0, 200)
        : existing.genre,
    poster:
      body.poster !== undefined
        ? String(body.poster).slice(0, 1000)
        : existing.poster,
    rating:
      body.rating !== undefined
        ? Math.min(10, Math.max(0, Number(body.rating) || 0))
        : existing.rating,
    review:
      body.review !== undefined
        ? String(body.review).slice(0, 5000)
        : existing.review,
    favorite:
      body.favorite !== undefined
        ? Boolean(body.favorite)
        : existing.favorite,
  };

  if (!updated.title) {
    return res.status(400).json({ error: "Movie title is required" });
  }

  movies[index] = updated;
  writeJson(moviesFile, movies);

  res.json(updated);
});

app.delete("/api/admin/movies/:id", requireAdmin, (req, res) => {
  const movies = getMovies();
  const updated = movies.filter((movie) => movie.id !== req.params.id);

  if (updated.length === movies.length) {
    return res.status(404).json({ error: "Movie not found" });
  }

  writeJson(moviesFile, updated);

  res.json({ success: true });
});

// ADMIN YOUTUBE MANAGEMENT

app.post("/api/admin/videos", requireAdmin, (req, res) => {
  const body = req.body || {};

  if (
    typeof body.videoId !== "string" ||
    !/^[a-zA-Z0-9_-]{6,20}$/.test(body.videoId)
  ) {
    return res.status(400).json({ error: "Invalid YouTube video ID" });
  }

  const video = {
    id: crypto.randomUUID(),
    videoId: body.videoId,
    title:
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim().slice(0, 200)
        : "Untitled Video",
    description: String(body.description || "").slice(0, 2000),
  };

  const videos = getVideos();

  videos.unshift(video);
  writeJson(videosFile, videos);

  res.status(201).json(video);
});

app.delete("/api/admin/videos/:id", requireAdmin, (req, res) => {
  const videos = getVideos();
  const updated = videos.filter((video) => video.id !== req.params.id);

  if (updated.length === videos.length) {
    return res.status(404).json({ error: "Video not found" });
  }

  writeJson(videosFile, updated);

  res.json({ success: true });
});


// IMAGE UPLOADS

const uploadsDirectory = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDirectory, { recursive: true });

app.use(
  "/api/uploads",
  (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  },
  express.static(uploadsDirectory)
);

const imageTypes = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

app.post(
  "/api/admin/upload",
  requireAdmin,
  express.raw({ type: Object.keys(imageTypes), limit: "5mb" }),
  (req, res) => {
    const extension = imageTypes[req.headers["content-type"]];

    if (!extension || !Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({
        error: "Please upload a PNG, JPG, WEBP or GIF image (max 5MB).",
      });
    }

    const filename = `${crypto.randomUUID()}.${extension}`;
    fs.writeFileSync(path.join(uploadsDirectory, filename), req.body);

    res.status(201).json({ url: `/api/uploads/${filename}` });
  }
);


// PROJECTS

app.get("/api/content/projects", (req, res) => {
  res.json(getProjects());
});

app.post("/api/admin/projects", requireAdmin, (req, res) => {
  const body = req.body || {};

  if (typeof body.title !== "string" || !body.title.trim()) {
    return res.status(400).json({ error: "Project title is required" });
  }

  const rawTags = Array.isArray(body.tags)
    ? body.tags
    : String(body.tags || "").split(",");

  const project = {
    id: crypto.randomUUID(),
    title: body.title.trim().slice(0, 200),
    description: String(body.description || "").slice(0, 2000),
    tags: rawTags
      .map((tag) => String(tag).trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 10),
    live: cleanUrl(body.live),
    github: cleanUrl(body.github),
        thumbnail: cleanThumbnail(body.thumbnail),
  };

  const projects = getProjects();
  projects.push(project);
  writeJson(projectsFile, projects);

  res.status(201).json(project);
});

app.delete("/api/admin/projects/:id", requireAdmin, (req, res) => {
  const projects = getProjects();
  const removed = projects.find((project) => project.id === req.params.id);

  if (!removed) {
    return res.status(404).json({ error: "Project not found" });
  }

  writeJson(
    projectsFile,
    projects.filter((project) => project.id !== req.params.id)
  );

  if (removed.thumbnail) {
    fs.rm(
      path.join(uploadsDirectory, path.basename(removed.thumbnail)),
      { force: true },
      () => {}
    );
  }

  res.json({ success: true });
});
// ADMIN PERSONAL STATUS

app.put("/api/admin/status", requireAdmin, (req, res) => {
  const body = req.body || {};

  const status = {
    currentlyWatching: {
      title: String(body.currentlyWatching?.title || "").slice(0, 200),
      year: String(body.currentlyWatching?.year || "").slice(0, 10),
    },
    currentlyListening: {
      title: String(body.currentlyListening?.title || "").slice(0, 200),
      artist: String(body.currentlyListening?.artist || "").slice(0, 200),
    },
    currentlyCreating: {
      title: String(body.currentlyCreating?.title || "").slice(0, 200),
      detail: String(body.currentlyCreating?.detail || "").slice(0, 500),
    },
  };

  writeJson(statusFile, status);

  res.json({
    success: true,
    status,
  });
});


// YOUTUBE PLAYLIST TITLE

app.get("/api/youtube/playlist-title", async (req, res) => {
  try {
    const playlistUrl = req.query.url;

    if (typeof playlistUrl !== "string") {
      return res.status(400).json({ error: "Playlist URL is required" });
    }

    const url = new URL(playlistUrl);

    const allowedHosts = [
      "youtube.com",
      "www.youtube.com",
      "music.youtube.com",
    ];

    if (!allowedHosts.includes(url.hostname)) {
      return res.status(400).json({ error: "Invalid YouTube URL" });
    }

    const playlistId = url.searchParams.get("list");

    if (!playlistId || !/^[a-zA-Z0-9_-]+$/.test(playlistId)) {
      return res.status(400).json({ error: "Invalid playlist link" });
    }

    const response = await fetch(
      `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`
    );

    if (!response.ok) {
      throw new Error("Could not retrieve playlist information");
    }

    const html = await response.text();

    const match = html.match(/<meta property="og:title" content="([^"]+)"/);

    if (!match) {
      throw new Error("Could not find playlist title");
    }

    const title = match[1]
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
const imageMatch = html.match(
  /<meta property="og:image" content="([^"]+)"/
);

const thumbnail = imageMatch
  ? imageMatch[1].replace(/&amp;/g, "&")
  : "";

res.json({ title, thumbnail });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ADMIN MUSIC MANAGEMENT

app.post("/api/admin/music/:type", requireAdmin, (req, res) => {
  const { type } = req.params;

  if (type !== "songs" && type !== "albums") {
    return res.status(400).json({ error: "Invalid music type" });
  }

  const body = req.body || {};

  if (
  typeof body.title !== "string" ||
  !body.title.trim()
) {
  return res.status(400).json({
    error: "Title is required",
  });
}

  const music = getMusic();

  const item = {
    id: crypto.randomUUID(),
    title: body.title.trim().slice(0, 200),
    artist: typeof body.artist === "string" ? body.artist.trim().slice(0, 200) : "",
    cover: String(body.cover || "").slice(0, 1000),
    link: String(body.link || "").slice(0, 1000),
    description: String(body.description || "").slice(0, 2000),
    ...(type === "albums"
      ? { year: String(body.year || "").slice(0, 10) }
      : {}),
  };

  music[type].unshift(item);
  writeJson(musicFile, music);

  res.status(201).json(item);
});

app.delete("/api/admin/music/:type/:id", requireAdmin, (req, res) => {
  const { type, id } = req.params;

  if (type !== "songs" && type !== "albums") {
    return res.status(400).json({ error: "Invalid music type" });
  }

  const music = getMusic();
  const updated = music[type].filter((item) => item.id !== id);

  if (updated.length === music[type].length) {
    return res.status(404).json({ error: "Music item not found" });
  }

  music[type] = updated;
  writeJson(musicFile, music);

  res.json({ success: true });
});

// VISITOR MOVIE RECOMMENDATIONS

app.post("/api/recommendations", (req, res) => {
  try {
    const body = req.body || {};

    if (!body.movieId || !body.title) {
      return res.status(400).json({
        error: "Movie information is required",
      });
    }

    const recommendations = readJson(recommendationsFile, []);

    recommendations.push({
      id: crypto.randomUUID(),
      movieId: String(body.movieId).slice(0, 50),
      title: String(body.title).slice(0, 200),
      year: String(body.year || "").slice(0, 10),
      poster: String(body.poster || "").slice(0, 1000),
      recommendedBy: String(body.recommendedBy || "Anonymous").slice(0, 100),
      message: String(body.message || "").slice(0, 1000),
      date: new Date().toISOString(),
    });

    writeJson(recommendationsFile, recommendations);

    res.json({
      success: true,
      message: "Recommendation received!",
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    res.status(500).json({
      error: "Could not save recommendation",
    });
  }
});

app.get("/api/recommendations", requireAdmin, (req, res) => {
  try {
    res.json(readJson(recommendationsFile, []));
  } catch (error) {
    console.error("Could not load recommendations:", error);

    res.status(500).json({
      error: "Could not load recommendations",
    });
  }
});

// TMDB SEARCH

app.get("/api/movies/search", async (req, res) => {
  try {
    const query = req.query.query?.trim();

    if (!query || query.length > 150) {
      return res.status(400).json({
        error: "A valid movie title is required",
      });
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

    res.json(await response.json());
  } catch (error) {
    console.error("Movie search error:", error);

    res.status(500).json({
      error: "Movie search failed",
    });
  }
});

// TMDB MOVIE DETAILS

app.get("/api/movies/:id", async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const apiKey = await getTMDbKey();

    const url = new URL(
      `https://api.themoviedb.org/3/movie/${req.params.id}`
    );

    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`TMDb details failed: ${response.status}`);
    }

    res.json(await response.json());
  } catch (error) {
    console.error("Movie details error:", error);

    res.status(500).json({
      error: "Could not load movie details",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
