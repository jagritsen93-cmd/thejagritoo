const DEFAULT_STATUS = {
  currentlyWatching: { title: "", year: "" },
  currentlyListening: { title: "", artist: "" },
  currentlyCreating: {
    title: "YouTube & projects",
    detail: "Making ideas come alive"
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

function error(message, status = 400) {
  return json({ error: message }, status);
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function getItems(db, collection) {
  const result = await db
    .prepare(
      "SELECT data_json FROM content_items WHERE collection = ? ORDER BY sort_order"
    )
    .bind(collection)
    .all();

  return (result.results || []).map(row => JSON.parse(row.data_json));
}

async function saveItem(db, collection, item, sortOrder = 0) {
  await db
    .prepare(
      `INSERT INTO content_items (collection, id, sort_order, data_json)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(collection, id) DO UPDATE SET
       sort_order = excluded.sort_order,
       data_json = excluded.data_json`
    )
    .bind(collection, String(item.id), sortOrder, JSON.stringify(item))
    .run();
}

async function deleteItem(db, collection, id) {
  const result = await db
    .prepare(
      "DELETE FROM content_items WHERE collection = ? AND id = ?"
    )
    .bind(collection, String(id))
    .run();

  return result.meta.changes > 0;
}

async function getStatus(db) {
  const result = await db
    .prepare("SELECT data_json FROM app_state WHERE key = ?")
    .bind("personalStatus")
    .first();

  if (!result) return DEFAULT_STATUS;

  return {
    ...DEFAULT_STATUS,
    ...JSON.parse(result.data_json)
  };
}

async function saveStatus(db, status) {
  await db
    .prepare(
      `INSERT INTO app_state (key, data_json)
       VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET data_json = excluded.data_json`
    )
    .bind("personalStatus", JSON.stringify(status))
    .run();
}

async function sha256(value) {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function safeCompare(a, b) {
  if (a.length !== b.length) return false;

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

function createToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function requireAdmin(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!/^[a-f0-9]{64}$/i.test(token)) return false;

  const tokenHash = await sha256(token);
  const now = Math.floor(Date.now() / 1000);

  const session = await env.thejagritoo_db
    .prepare(
      "SELECT token_hash FROM admin_sessions WHERE token_hash = ? AND expires_at > ?"
    )
    .bind(tokenHash, now)
    .first();

  return Boolean(session);
}

async function login(request, env) {
  if (!env.ADMIN_PASSWORD) {
    return error("Admin password is not configured.", 500);
  }

  const body = await readBody(request);

  if (!body || typeof body.password !== "string") {
    return error("Password is required.", 400);
  }

  const db = env.thejagritoo_db;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256(ip);
  const now = Math.floor(Date.now() / 1000);

  const attempts = await db
    .prepare(
      "SELECT attempt_count, started_at FROM login_attempts WHERE ip_hash = ?"
    )
    .bind(ipHash)
    .first();

  if (
    attempts &&
    now - attempts.started_at < 900 &&
    attempts.attempt_count >= 5
  ) {
    return error("Too many login attempts. Try again in 15 minutes.", 429);
  }

  const expectedHash = await sha256(env.ADMIN_PASSWORD);
  const suppliedHash = await sha256(body.password);

  if (!safeCompare(expectedHash, suppliedHash)) {
    if (attempts && now - attempts.started_at < 900) {
      await db
        .prepare(
          `UPDATE login_attempts
           SET attempt_count = attempt_count + 1
           WHERE ip_hash = ?`
        )
        .bind(ipHash)
        .run();
    } else {
      await db
        .prepare(
          `INSERT INTO login_attempts (ip_hash, attempt_count, started_at)
           VALUES (?, 1, ?)
           ON CONFLICT(ip_hash) DO UPDATE SET
           attempt_count = 1,
           started_at = excluded.started_at`
        )
        .bind(ipHash, now)
        .run();
    }

    return error("Incorrect password.", 401);
  }

  await db
    .prepare("DELETE FROM login_attempts WHERE ip_hash = ?")
    .bind(ipHash)
    .run();

  const token = createToken();
  const tokenHash = await sha256(token);

  await db
    .prepare(
      "INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)"
    )
    .bind(tokenHash, now + 8 * 60 * 60)
    .run();

  return json({ success: true, token });
}

async function logout(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (/^[a-f0-9]{64}$/i.test(token)) {
    await env.thejagritoo_db
      .prepare("DELETE FROM admin_sessions WHERE token_hash = ?")
      .bind(await sha256(token))
      .run();
  }

  return json({ success: true });
}

async function handlePublicApi(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "GET" && pathname === "/api/content/movies") {
    return json(await getItems(db, "movies"));
  }

  if (method === "GET" && pathname === "/api/content/videos") {
    return json(await getItems(db, "videos"));
  }

  if (method === "GET" && pathname === "/api/content/instagram") {
  return json(await getItems(db, "instagram"));
}

  if (method === "GET" && pathname === "/api/content/watchlist") {
    return json(await getItems(db, "watchlist"));
  }

  if (method === "GET" && pathname === "/api/content/projects") {
    return json(await getItems(db, "projects"));
  }

  if (method === "GET" && pathname === "/api/content/music") {
    const [songs, albums] = await Promise.all([
      getItems(db, "songs"),
      getItems(db, "albums")
    ]);

    return json({ songs, albums });
  }

  if (method === "GET" && pathname === "/api/content/status") {
    return json(await getStatus(db));
  }

  if (method === "POST" && pathname === "/api/recommendations") {
    const body = await readBody(request);

    if (!body || !body.movieId || !body.title) {
      return error("Movie information is required.");
    }

    const recommendation = {
      id: crypto.randomUUID(),
      movieId: String(body.movieId),
      title: String(body.title).slice(0, 200),
      year: String(body.year || "").slice(0, 10),
      poster: String(body.poster || "").slice(0, 1000),
      recommendedBy: String(body.recommendedBy || "Anonymous").slice(0, 80),
      message: String(body.message || "").slice(0, 500),
      date: new Date().toISOString()
    };

    await db
      .prepare(
        "INSERT INTO recommendations (id, data_json, created_at) VALUES (?, ?, ?)"
      )
      .bind(
        recommendation.id,
        JSON.stringify(recommendation),
        recommendation.date
      )
      .run();

    return json({ success: true, recommendation }, 201);
  }

  return null;
} 

async function handleAdminApi(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "GET" && pathname === "/api/recommendations") {
    const result = await db
      .prepare(
        "SELECT data_json FROM recommendations ORDER BY created_at DESC"
      )
      .all();

    return json(
      (result.results || []).map(row => JSON.parse(row.data_json))
    );
  }

  return null;
}

async function handleMovieAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "POST" && pathname === "/api/admin/movies") {
    const body = await readBody(request);

    if (!body || !String(body.title || "").trim()) {
      return error("Movie title is required.");
    }

    const movies = await getItems(db, "movies");

    if (
      body.tmdbId &&
      movies.some(movie => String(movie.tmdbId) === String(body.tmdbId))
    ) {
      return error("This movie is already in your diary.", 409);
    }

    const movie = {
      id: crypto.randomUUID(),
      tmdbId: body.tmdbId || null,
      title: String(body.title).slice(0, 200),
      year: String(body.year || "").slice(0, 10),
      genre: String(body.genre || "").slice(0, 150),
      poster: String(body.poster || "").slice(0, 1000),
      rating: Math.min(10, Math.max(0, Number(body.rating) || 0)),
      tmdbRating: Number(body.tmdbRating) || 0,
      overview: String(body.overview || "").slice(0, 2000),
      review: String(body.review || "").slice(0, 2000),
      favorite: Boolean(body.favorite)
    };

    await saveItem(db, "movies", movie, -Date.now());

    return json({ success: true, movie }, 201);
  }

  const match = pathname.match(/^\/api\/admin\/movies\/([^/]+)$/);

  if (!match) return null;

  const id = decodeURIComponent(match[1]);
  const movies = await getItems(db, "movies");
  const movie = movies.find(item => String(item.id) === id);

  if (!movie) return error("Movie not found.", 404);

  if (method === "PUT") {
    const body = await readBody(request);

    if (!body || typeof body !== "object") {
      return error("Invalid movie information.");
    }

    const updated = { ...movie };

    for (const field of [
      "title", "year", "genre", "poster", "review"
    ]) {
      if (body[field] !== undefined) {
        updated[field] = String(body[field]).slice(
          0,
          field === "review" ? 2000 : 1000
        );
      }
    }

    if (body.rating !== undefined) {
      updated.rating = Math.min(10, Math.max(0, Number(body.rating) || 0));
    }

    if (body.favorite !== undefined) {
      updated.favorite = Boolean(body.favorite);
    }

    if (!updated.title.trim()) {
      return error("Movie title is required.");
    }

    await saveItem(
      db,
      "movies",
      updated,
      movies.indexOf(movie)
    );

    return json({ success: true, movie: updated });
  }

  if (method === "DELETE") {
    await deleteItem(db, "movies", id);
    return json({ success: true });
  }

  return null;
}


async function handleVideoAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "POST" && pathname === "/api/admin/videos") {
    const body = await readBody(request);

    if (!body || !/^[a-zA-Z0-9_-]{6,20}$/.test(String(body.videoId || ""))) {
      return error("A valid YouTube video ID is required.");
    }

    const videos = await getItems(db, "videos");

    if (videos.some(video => video.videoId === body.videoId)) {
      return error("This video is already added.", 409);
    }

    const video = {
      id: crypto.randomUUID(),
      videoId: body.videoId,
      title: String(body.title || "Untitled Video").slice(0, 200),
      description: String(body.description || "").slice(0, 1000)
    };

    await saveItem(db, "videos", video, -Date.now());

    return json({ success: true, video }, 201);
  }

  const match = pathname.match(/^\/api\/admin\/videos\/([^/]+)$/);

  if (method === "DELETE" && match) {
    const deleted = await deleteItem(
      db,
      "videos",
      decodeURIComponent(match[1])
    );

    if (!deleted) return error("Video not found.", 404);

    return json({ success: true });
  }

  return null;
}

async function handleInstagramAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "POST" && pathname === "/api/admin/instagram") {
    const body = await readBody(request);

    if (!body || !String(body.url || "").trim()) {
      return error("Instagram Reel URL is required.");
    }

    let url;

    try {
      const parsed = new URL(String(body.url).trim());

      if (
        !["instagram.com", "www.instagram.com"].includes(parsed.hostname) ||
       !(
  parsed.pathname.startsWith("/reel/") ||
  parsed.pathname.startsWith("/p/")
)
      ) {
        return error("Please provide a valid Instagram Reel URL.");
      }

    url = `https://www.instagram.com${parsed.pathname.replace(/\/+$/, "")}/`;
    } catch {
      return error("Invalid Instagram URL.");
    }

    const reels = await getItems(db, "instagram");

    if (reels.some(reel => reel.url === url)) {
      return error("This Reel is already saved.", 409);
    }

   let fetchedTitle = "";
let fetchedThumbnail = "";

try {
  const instagramResponse = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      Accept: "text/html",
    },
  });

  if (instagramResponse.ok) {
    const html = await instagramResponse.text();

    const getMeta = (property) => {
      const tags = html.match(/<meta\b[^>]*>/gi) || [];

      const tag = tags.find((item) =>
        new RegExp(
          `(?:property|name)=["']${property}["']`,
          "i"
        ).test(item)
      );

      return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1] || "";
    };

    fetchedTitle = getMeta("og:title");
    fetchedThumbnail = getMeta("og:image");
  }
} catch (error) {
  console.log("Instagram metadata unavailable:", error.message);
}

const reel = {
  id: crypto.randomUUID(),
  url,
  title: String(body.title || fetchedTitle || "Saved Post").slice(0, 200),
  thumbnail: String(body.thumbnail || fetchedThumbnail || "").trim()
};

    await saveItem(db, "instagram", reel, -Date.now());

    return json({ success: true, reel }, 201);
  }

  const match = pathname.match(/^\/api\/admin\/instagram\/([^/]+)$/);

  if (method === "DELETE" && match) {
    const deleted = await deleteItem(
      db,
      "instagram",
      decodeURIComponent(match[1])
    );

    if (!deleted) return error("Instagram Reel not found.", 404);

    return json({ success: true });
  }

  return null;
}

async function handleMusicAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  const match = pathname.match(
    /^\/api\/admin\/music\/(songs|albums)(?:\/([^/]+))?$/
  );

  if (!match) return null;

  const type = match[1];
  const id = match[2];

  if (method === "POST" && !id) {
    const body = await readBody(request);

    if (!body || !String(body.title || "").trim()) {
      return error("Music title is required.");
    }

    const items = await getItems(db, type);

    const item = {
      id: crypto.randomUUID(),
      title: String(body.title).slice(0, 200),
      artist: String(body.artist || "").slice(0, 150),
      cover: String(body.cover || "").slice(0, 1000),
      link: String(body.link || "").slice(0, 1000),
      description: String(body.description || "").slice(0, 1000)
    };

    if (type === "albums") {
      item.year = String(body.year || "").slice(0, 10);
    }

    await saveItem(db, type, item, -Date.now());

    return json({ success: true, item }, 201);
  }

  if (method === "DELETE" && id) {
    const deleted = await deleteItem(
      db,
      type,
      decodeURIComponent(id)
    );

    if (!deleted) return error("Music item not found.", 404);

    return json({ success: true });
  }

  return null;
}

async function handleStatusAdmin(request, env, pathname) {
  if (
    request.method !== "PUT" ||
    pathname !== "/api/admin/status"
  ) {
    return null;
  }

  const body = await readBody(request);

  if (!body || typeof body !== "object") {
    return error("Invalid status information.");
  }

  const current = await getStatus(env.thejagritoo_db);

  const status = {
    currentlyWatching: {
      title: String(
        body.currentlyWatching?.title ?? current.currentlyWatching.title
      ).slice(0, 200),
      year: String(
        body.currentlyWatching?.year ?? current.currentlyWatching.year
      ).slice(0, 10)
    },

    currentlyListening: {
      title: String(
        body.currentlyListening?.title ?? current.currentlyListening.title
      ).slice(0, 200),
      artist: String(
        body.currentlyListening?.artist ?? current.currentlyListening.artist
      ).slice(0, 150)
    },

    currentlyCreating: {
      title: String(
        body.currentlyCreating?.title ?? current.currentlyCreating.title
      ).slice(0, 200),
      detail: String(
        body.currentlyCreating?.detail ?? current.currentlyCreating.detail
      ).slice(0, 300)
    }
  };

  await saveStatus(env.thejagritoo_db, status);

  return json({ success: true, status });
}




async function handleWatchlistAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "POST" && pathname === "/api/admin/watchlist") {
    const body = await readBody(request);

    if (!body || !body.tmdbId || !String(body.title || "").trim()) {
      return error("A valid movie and TMDb ID are required.");
    }

    const items = await getItems(db, "watchlist");

    if (items.some(item => String(item.tmdbId) === String(body.tmdbId))) {
      return error("This movie is already in your watchlist.", 409);
    }

    const item = {
      id: String(body.tmdbId),
      tmdbId: String(body.tmdbId),
      title: String(body.title).slice(0, 200),
      year: String(body.year || "").slice(0, 10),
      genre: String(body.genre || "").slice(0, 200),
      poster: String(body.poster || "").slice(0, 1000),
      tmdbRating: Number(body.tmdbRating) || 0,
      overview: String(body.overview || "").slice(0, 2000)
    };

    await saveItem(db, "watchlist", item, -Date.now());

    return json({ success: true, item }, 201);
  }

  const match = pathname.match(/^\/api\/admin\/watchlist\/([^/]+)$/);

  if (method === "DELETE" && match) {
    const deleted = await deleteItem(
      db,
      "watchlist",
      decodeURIComponent(match[1])
    );

    if (!deleted) return error("Watchlist movie not found.", 404);

    return json({ success: true });
  }

  return null;
}
async function handleProjectAdmin(request, env, pathname) {
  const db = env.thejagritoo_db;
  const method = request.method;

  if (method === "POST" && pathname === "/api/admin/projects") {
    const body = await readBody(request);

    if (!body || !String(body.title || "").trim()) {
      return error("Project title is required.");
    }

    const cleanUrl = value => {
      if (!value) return "";

      try {
        const url = new URL(String(value));

        return ["http:", "https:"].includes(url.protocol)
          ? url.href.slice(0, 1000)
          : "";
      } catch {
        return "";
      }
    };

    const project = {
      id: crypto.randomUUID(),
      title: String(body.title).slice(0, 200),
      description: String(body.description || "").slice(0, 2000),
    tags: (Array.isArray(body.tags)
  ? body.tags
  : String(body.tags || "").split(",")
)
  .map(tag => String(tag).trim().slice(0, 40))
  .filter(Boolean)
  .slice(0, 10),
      live: cleanUrl(body.live),
      github: cleanUrl(body.github),
      thumbnail: cleanUrl(body.thumbnail)
    };

    await saveItem(db, "projects", project, -Date.now());

    return json({ success: true, project }, 201);
  }

  const match = pathname.match(/^\/api\/admin\/projects\/([^/]+)$/);

  if (method === "DELETE" && match) {
    const deleted = await deleteItem(
      db,
      "projects",
      decodeURIComponent(match[1])
    );

    if (!deleted) return error("Project not found.", 404);

    return json({ success: true });
  }

  return null;
}

async function handleMovieLookup(request, env, pathname) {
  if (!pathname.startsWith("/api/movies/")) return null;

  if (!env.TMDB_API_KEY) {
    return error("TMDb API key is not configured.", 500);
  }

const headers = {
  accept: "application/json"
};

  if (pathname === "/api/movies/search" && request.method === "GET") {
    const query = new URL(request.url).searchParams.get("query")?.trim();

    if (!query || query.length > 150) {
      return error("A valid movie search query is required.");
    }

    const url = new URL("https://api.themoviedb.org/3/search/movie");
    url.searchParams.set("api_key", env.TMDB_API_KEY);
    url.searchParams.set("query", query);
    url.searchParams.set("include_adult", "false");

    const response = await fetch(url, { headers });
    const data = await response.json();

    return json(data, response.status);
  }

  const match = pathname.match(/^\/api\/movies\/(\d+)$/);

  if (match && request.method === "GET") {
   const url = new URL(
  `https://api.themoviedb.org/3/movie/${match[1]}`
);

url.searchParams.set("api_key", env.TMDB_API_KEY);

const response = await fetch(url);
    const data = await response.json();

    return json(data, response.status);
  }

  return null;
}

async function handleYouTube(request, pathname) {
  if (
    request.method !== "GET" ||
    pathname !== "/api/youtube/playlist-title"
  ) {
    return null;
  }

  const url = new URL(request.url).searchParams.get("url");

  if (!url || url.length > 1000) {
    return error("A valid YouTube playlist URL is required.");
  }

  let parsed;

  try {
    parsed = new URL(url);
  } catch {
    return error("Invalid YouTube URL.");
  }

  const allowedHosts = [
    "youtube.com",
    "www.youtube.com",
    "music.youtube.com"
  ];

  if (
    !allowedHosts.includes(parsed.hostname) ||
    !parsed.searchParams.get("list")
  ) {
    return error("Please provide a valid YouTube playlist URL.");
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });

  if (!response.ok) {
    return error("Could not retrieve YouTube playlist information.", 502);
  }

  const html = await response.text();

  function getMeta(property) {
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = html.match(
      new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["']`, "i")
    );

    return match ? match[1]
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'") : "";
  }

  return json({
    title: getMeta("og:title"),
    thumbnail: getMeta("og:image")
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const pathname = new URL(request.url).pathname;

  try {
    if (!env.thejagritoo_db) {
      return error("Database binding is missing.", 500);
    }

    // Public admin login and logout
    if (pathname === "/api/admin/login" && request.method === "POST") {
      return await login(request, env);
    }

    if (pathname === "/api/admin/logout" && request.method === "POST") {
      return await logout(request, env);
    }

    // Public website API
    const publicResult = await handlePublicApi(request, env, pathname);
    if (publicResult) return publicResult;

    // TMDb and YouTube helpers
    const movieResult = await handleMovieLookup(request, env, pathname);
    if (movieResult) return movieResult;

    const youtubeResult = await handleYouTube(request, pathname);
    if (youtubeResult) return youtubeResult;

    // All remaining admin endpoints require authentication
    if (
      pathname.startsWith("/api/admin/") ||
      pathname === "/api/recommendations"
    ) {
      const authenticated = await requireAdmin(request, env);

      if (!authenticated) {
        return error("Unauthorized. Please log in again.", 401);
      }

      // File uploads are unavailable without external storage.
      if (pathname === "/api/admin/upload") {
        return error(
          "Image uploads are not enabled. Please use an externally hosted image URL.",
          501
        );
      }

      const adminHandlers = [
        handleAdminApi,
        handleMovieAdmin,
        handleVideoAdmin,
        handleInstagramAdmin,
        handleMusicAdmin,
        handleStatusAdmin,
        handleWatchlistAdmin,
        handleProjectAdmin
      ];

      for (const handler of adminHandlers) {
        const result = await handler(request, env, pathname);
        if (result) return result;
      }
    }

    return error("API route not found.", 404);

  } catch (err) {
    console.error("Cloudflare API error:", err?.stack || err?.message || String(err));
    return error("Internal server error.", 500);
  }
}




