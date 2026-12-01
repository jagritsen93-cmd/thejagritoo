
import { useState, useEffect } from "react";


const emptyMovie = {
  title: "",
  year: "",
  genre: "",
  poster: "",
  rating: "8",
  review: "",
  favorite: false,
};

function getVideoId(url) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1);
    }

    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }

      const match = parsed.pathname.match(/\/(embed|shorts)\/([^/]+)/);
      return match ? match[2] : null;
    }

    return null;
  } catch {
    return null;
  }
}

export default function Admin() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [adminToken, setAdminToken] = useState("");
  const [activeSection, setActiveSection] = useState("OVERVIEW");
const [recommendations, setRecommendations] = useState([]);
const [recommendationsLoading, setRecommendationsLoading] = useState(false);

useEffect(() => {
  if (activeSection !== "MOVIE RECOMMENDATIONS") return;

  const fetchRecommendations = async () => {
    setRecommendationsLoading(true);

    try {
const response = await fetch("/api/recommendations", {
  headers: {
    Authorization: `Bearer ${adminToken}`,
  },
});      const data = await response.json();

      if (!response.ok) throw new Error("Could not load recommendations");

      setRecommendations(data);
    } catch (error) {
      console.error(error);
      alert("Could not load movie recommendations.");
    } finally {
      setRecommendationsLoading(false);
    }
  };

  fetchRecommendations();
}, [activeSection, adminToken]);
  const [videos, setVideos] = useState([]);
  const [instagramReels, setInstagramReels] = useState([]);
const [instagramUrl, setInstagramUrl] = useState("");
const [instagramTitle, setInstagramTitle] = useState("");
const [instagramThumbnail, setInstagramThumbnail] = useState("");
  const [projects, setProjects] = useState([]);
const [projectForm, setProjectForm] = useState({
  title: "",
  description: "",
  tags: "",
  live: "",
  github: "",
  thumbnail: "",
});
  const [songs, setSongs] = useState([]);
const [albums, setAlbums] = useState([]);

const [musicForm, setMusicForm] = useState({
  title: "",
  artist: "",
  cover: "",
  link: "",
  description: "",
  year: "",
});

const [musicType, setMusicType] = useState("songs");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [movies, setMovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);

const [movieForm, setMovieForm] = useState(emptyMovie);
const [editingMovieId, setEditingMovieId] = useState(null);
const [tmdbSearch, setTmdbSearch] = useState("");
const [tmdbLoading, setTmdbLoading] = useState(false);
const [tmdbError, setTmdbError] = useState("");
const [tmdbResults, setTmdbResults] = useState([]);
const [currentlyWatching, setCurrentlyWatching] = useState({
  title: "",
  year: "",
});

const [currentlyListening, setCurrentlyListening] = useState({
  title: "",
  artist: "",
});

const [currentlyCreating, setCurrentlyCreating] = useState({
  title: "YouTube & projects",
  detail: "Making ideas come alive",
});

const [contentLoading, setContentLoading] = useState(false);
const saveCurrentlyWatching = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/status", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentlyWatching,
        currentlyListening,
        currentlyCreating,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save status");
    }

    window.dispatchEvent(new Event("jagritoo-status-update"));
    alert("Personal status saved successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const saveCurrentlyCreating = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/status", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentlyWatching,
        currentlyListening,
        currentlyCreating,
      }),
    });

    window.dispatchEvent(new Event("jagritoo-status-update"));
    alert("Currently Creating status saved!");
  } catch (error) {
    alert(error.message);
  }
};

 
useEffect(() => {
  if (!loggedIn || !adminToken) return;

  const loadContent = async () => {
    setContentLoading(true);

    try {
     const [moviesRes, videosRes, statusRes, musicRes] = await Promise.all([
  fetch("/api/content/movies"),
  fetch("/api/content/videos"),
  fetch("/api/content/status"),
  fetch("/api/content/music"),
]);

     if (
  !moviesRes.ok ||
  !videosRes.ok ||
  !statusRes.ok ||
  !musicRes.ok
) {
        throw new Error("Could not load website content");
      }
const [
  moviesData,
  videosData,
  statusData,
  musicData,
  watchlistData,
  projectsData,
  instagramData
] = await Promise.all([
  moviesRes.json(),
  videosRes.json(),
  statusRes.json(),
  musicRes.json(),
  fetch("/api/content/watchlist").then((res) => {
    if (!res.ok) throw new Error("Could not load Watchlist");
    return res.json();
  }),
  fetch("/api/content/projects").then((res) => {
    if (!res.ok) throw new Error("Could not load projects");
    return res.json();
  }),
  fetch("/api/content/instagram").then((res) => {
    if (!res.ok) throw new Error("Could not load Instagram Reels");
    return res.json();
  }),
]);
      setMovies(moviesData);
      setWatchlist(watchlistData);
      setVideos(videosData);
      setInstagramReels(instagramData);
      setProjects(projectsData);
      setSongs(musicData.songs || []);
      setAlbums(musicData.albums || []);
      setCurrentlyWatching(statusData.currentlyWatching);
      setCurrentlyListening(statusData.currentlyListening);
      setCurrentlyCreating(statusData.currentlyCreating);
    } catch (error) {
      console.error("Content loading error:", error);
      alert("Could not load website content.");
    } finally {
      setContentLoading(false);
    }
  };

  loadContent();
}, [loggedIn, adminToken]);
  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Login failed");
      return;
    }

    setAdminToken(data.token);
    setLoggedIn(true);
    setPassword("");
  } catch (error) {
    alert("Could not connect to the server.");
  }
};

 const saveCurrentlyListening = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/status", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentlyWatching,
        currentlyListening,
        currentlyCreating,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save status");
    }

    window.dispatchEvent(new Event("jagritoo-status-update"));
    alert("Listening status saved successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const addMusicItem = async (e) => {
  e.preventDefault();

  try {
    const link = musicForm.link.trim();
    let musicData;

    if (musicType === "songs") {
      const videoId = getVideoId(link);

      if (!videoId) {
        throw new Error("Please enter a valid YouTube video link.");
      }

      const metadataResponse = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${videoId}`
        )}&format=json`
      );

      if (!metadataResponse.ok) {
        throw new Error("Could not fetch YouTube video title.");
      }

      const metadata = await metadataResponse.json();

      musicData = {
        ...musicForm,
        title: metadata.title,
        artist: "",
        cover:
          musicForm.cover ||
          `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      };
    } else {
      const metadataResponse = await fetch(
        `/api/youtube/playlist-title?url=${encodeURIComponent(link)}`
      );

      const metadata = await metadataResponse.json();

      if (!metadataResponse.ok) {
        throw new Error(metadata.error || "Could not fetch playlist title.");
      }

      musicData = {
        ...musicForm,
        title: metadata.title,
        artist: "",
        cover: musicForm.cover || metadata.thumbnail || "",
      };
    }

    const response = await fetch(`/api/admin/music/${musicType}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(musicData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not add music");
    }

    if (musicType === "songs") {
      setSongs((prev) => [data, ...prev]);
    } else {
      setAlbums((prev) => [data, ...prev]);
    }

    setMusicForm({
      title: "",
      artist: "",
      cover: "",
      link: "",
      description: "",
      year: "",
    });

    alert(`${musicType === "songs" ? "Song" : "Album"} added successfully!`);
  } catch (error) {
    alert(error.message);
  }
};


const deleteMusicItem = async (type, id) => {
  if (!window.confirm(`Delete this ${type === "songs" ? "song" : "album"}?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/admin/music/${type}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not delete music");
    }

    if (type === "songs") {
      setSongs((prev) => prev.filter((item) => item.id !== id));
    } else {
      setAlbums((prev) => prev.filter((item) => item.id !== id));
    }

    alert("Music item deleted successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const addVideo = async (e) => {
  e.preventDefault();

  try {
    const videoId = getVideoId(url.trim());

    if (!videoId) {
      throw new Error("Please enter a valid YouTube video link.");
    }

    const metadataResponse = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`
    );

    if (!metadataResponse.ok) {
      throw new Error("Could not fetch YouTube video details.");
    }

    const metadata = await metadataResponse.json();

    const response = await fetch("/api/admin/videos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        videoId,
        title: title.trim() || metadata.title,
        description,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not add video.");
    }

    setVideos((prev) => [data, ...prev]);
    setTitle("");
    setUrl("");
    setDescription("");

    alert("Video added successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const addInstagramReel = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/instagram", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    body: JSON.stringify({
  url: instagramUrl.trim(),
  title: instagramTitle.trim(),
  thumbnail: instagramThumbnail.trim(),
}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save Instagram Reel.");
    }

    setInstagramReels((prev) => [data.reel, ...prev]);
    setInstagramUrl("");
    setInstagramTitle("");

    alert("Instagram Reel saved successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const deleteInstagramReel = async (id) => {
  if (!window.confirm("Remove this Instagram Reel?")) return;

  try {
    const response = await fetch(`/api/admin/instagram/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not delete Instagram Reel.");
    }

    setInstagramReels((prev) =>
      prev.filter((reel) => reel.id !== id)
    );

    alert("Instagram Reel removed!");
  } catch (error) {
    alert(error.message);
  }
};

 const deleteVideo = async (id) => {
  if (!window.confirm("Delete this video?")) return;

  try {
    const response = await fetch(`/api/admin/videos/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not delete video");
    }

    setVideos((previous) =>
      previous.filter((video) => video.id !== id)
    );
  } catch (error) {
    alert(error.message);
  }
};

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm">
         <div className="text-center">
  <p className="text-xs tracking-[0.3em] text-blood">
    HAVE YOU GOT ACCESS OR NOT?
  </p>

<h1 className="mt-1 font-display text-6xl">
        ADMIN<span className="text-blood"></span>
  </h1>
</div>

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-8 w-full bg-white/5 border border-white/20 p-4 outline-none"          />

          <button className="mt-4 w-1/2 mx-auto block bg-blood p-4 tracking-widest">
            LOGIN
        </button>
        </form>
      </div>
    );
  }

  const addProject = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/admin/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(projectForm),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not add project.");
    }

    setProjects((prev) => [...prev, data]);
    setProjectForm({
      title: "",
      description: "",
      tags: "",
      live: "",
      github: "",
      thumbnail: "",
    });

    alert("Project added successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const deleteProject = async (id) => {
  if (!window.confirm("Delete this project?")) return;

  try {
    const response = await fetch(`/api/admin/projects/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not delete project");
    }

    setProjects((prev) => prev.filter((project) => project.id !== id));
  } catch (error) {
    alert(error.message);
  }
};
const saveMovie = async (e) => {
  e.preventDefault();

  const movieData = {
    ...movieForm,
    rating: Number(movieForm.rating),
    favorite: Boolean(movieForm.favorite),
  };

  try {
    const isEditing = Boolean(editingMovieId);

    const response = await fetch(
      isEditing
        ? `/api/admin/movies/${editingMovieId}`
        : "/api/admin/movies",
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(movieData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save movie");
    }

    if (isEditing) {
      setMovies((previous) =>
        previous.map((movie) =>
          movie.id === editingMovieId ? data : movie
        )
      );
    } else {
      setMovies((previous) => [data, ...previous]);
    }

    setMovieForm(emptyMovie);
    setEditingMovieId(null);
  } catch (error) {
    alert(error.message);
  }
};


const editMovie = (movie) => {
  setMovieForm({
    title: movie.title || "",
    year: movie.year || "",
    genre: movie.genre || "",
    poster: movie.poster || "",
    rating: String(movie.rating ?? 8),
    review: movie.review || "",
    favorite: Boolean(movie.favorite),
  });

  setEditingMovieId(movie.id);
};

const deleteMovie = async (id) => {
  if (!window.confirm("Are you sure you want to delete this movie?")) {
    return;
  }

  try {
    const response = await fetch(`/api/admin/movies/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not delete movie");
    }

    setMovies((previous) =>
      previous.filter((movie) => movie.id !== id)
    );
  } catch (error) {
    alert(error.message);
  }
};
const searchTMDb = async (e) => {
  e.preventDefault();

  if (!tmdbSearch.trim()) return;

  setTmdbLoading(true);
  setTmdbError("");
  setTmdbResults([]);

  try {
    const response = await fetch(
      `/api/movies/search?query=${encodeURIComponent(tmdbSearch)}`
    );

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Search failed");

    setTmdbResults(data.results || []);

    if (!data.results?.length) {
      setTmdbError("No movies found. Try another title.");
    }
  } catch (error) {
    setTmdbError(error.message || "Could not connect to TMDb.");
  } finally {
    setTmdbLoading(false);
  }
};

const addTMDbMovie = async (movie) => {
  try {
    const response = await fetch(`/api/movies/${movie.id}`);

    if (!response.ok) {
      throw new Error("Could not fetch movie details");
    }

    const details = await response.json();

    const movieData = {
      tmdbId: movie.id,
      title: details.title,
      year: details.release_date?.slice(0, 4) || "",
      genre: details.genres?.map((genre) => genre.name).join(", ") || "",
      poster: details.poster_path
        ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
        : "",
      rating: "8",
      review: "",
      favorite: false,
    };

    const saveResponse = await fetch("/api/admin/movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(movieData),
    });

    const savedMovie = await saveResponse.json();

    if (!saveResponse.ok) {
      throw new Error(savedMovie.error || "Could not add movie");
    }

    setMovies((previous) => [savedMovie, ...previous]);
    alert("Movie added successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const addToAdminWatchlist = async (movie) => {
  try {
    const response = await fetch(`/api/movies/${movie.id}`);
    if (!response.ok) throw new Error("Could not fetch movie details");

    const details = await response.json();

    const response2 = await fetch("/api/admin/watchlist", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        tmdbId: movie.id,
        title: details.title,
        year: details.release_date?.slice(0, 4) || "",
        genre: details.genres?.map((genre) => genre.name).join(", ") || "",
        poster: details.poster_path
          ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
          : "",
        tmdbRating: details.vote_average || 0,
        overview: details.overview || "",
      }),
    });

    const data = await response2.json();

    if (!response2.ok) {
      throw new Error(data.error || "Could not add to Watchlist");
    }

    setWatchlist((previous) => [data, ...previous]);
    alert("Added to Watchlist!");
  } catch (error) {
    alert(error.message);
  }
};

const removeFromAdminWatchlist = async (id) => {
  if (!window.confirm("Remove this movie from your Watchlist?")) return;

  try {
    const response = await fetch(`/api/admin/watchlist/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not remove movie");
    }

    setWatchlist((previous) =>
      previous.filter((movie) => movie.id !== id)
    );
  } catch (error) {
    alert(error.message);
  }
};

 const sections = [
  "OVERVIEW",
  "YOUTUBE",
  "INSTAGRAM",
  "MOVIE DIARY",
  "PROJECTS",
  "WATCHLIST",
  "MOVIE RECOMMENDATIONS",
  "MUSIC CORNER",
  "PERSONAL STATUS",
];

  return (
    <div className="min-h-screen bg-[#080808] text-white md:flex">

      <aside className="border-b border-white/10 p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <h1 className="font-display text-3xl">
          JAGRITOO<span className="text-blood">.</span>
        </h1>

        <p className="mt-2 text-xs tracking-widest text-white/30">
          PRIVATE DASHBOARD
        </p>

        <nav className="mt-10 flex gap-5 overflow-x-auto md:flex-col md:gap-6">
          {sections.map((item) => (
            <button
              key={item}
              onClick={() => setActiveSection(item)}
              className={`whitespace-nowrap text-left text-xs tracking-widest transition ${
                activeSection === item
                  ? "text-blood"
                  : "text-white/50 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
  onClick={async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
    } finally {
      setAdminToken("");
      setLoggedIn(false);
    }
  }}
  className="mt-10 text-xs tracking-widest text-white/40 hover:text-blood"
>
  LOG OUT ↗
</button>
      </aside>

      <main className="min-w-0 flex-1 p-6 md:p-12">

        {activeSection === "OVERVIEW" && (
          <>
            <p className="text-xs tracking-[0.3em] text-blood">
              ADMINISTRATION
            </p>

            <h2 className="mt-4 font-display text-6xl">
              OVERVIEW<span className="text-blood">.</span>
            </h2>

            <p className="mt-3 text-white/40">
              Welcome back. Manage your website from here.
            </p>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sections.slice(1).map((item) => (
                <button
                  key={item}
                  onClick={() => setActiveSection(item)}
                  className="border border-white/10 p-6 text-left transition hover:border-blood"
                >
                  <p className="text-xs tracking-widest text-blood">
                    WEBSITE MANAGEMENT
                  </p>

                  <h3 className="mt-5 font-display text-2xl">
                    {item}
                  </h3>

                  <p className="mt-2 text-sm text-white/40">
                    Manage your {item.toLowerCase()} content.
                  </p>
                </button>
              ))}
            </div>
          </>
        )}

        {activeSection === "YOUTUBE" && (
          <>
            <p className="text-xs tracking-[0.3em] text-blood">
              CONTENT MANAGEMENT
            </p>

            <h2 className="mt-4 font-display text-6xl">
              YOUTUBE<span className="text-blood">.</span>
            </h2>

            <p className="mt-3 text-white/40">
              Add and manage videos on your website.
            </p>

            <form
              onSubmit={addVideo}
              className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
            >
              <h3 className="font-display text-2xl">ADD NEW VIDEO</h3>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video title (auto-fetch if empty)"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <input
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="YouTube video URL"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Video description"
                rows={3}
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <button className="bg-blood px-6 py-4 text-xs tracking-widest">
                + ADD VIDEO
              </button>
            </form>

            <div className="mt-14">
              <h3 className="font-display text-3xl">
                YOUR VIDEOS ({videos.length})
              </h3>

              {videos.length === 0 ? (
                <p className="mt-6 text-white/40">
                  No videos added yet.
                </p>
              ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {videos.map((video) => (
                    <div
                      key={video.id}
                      className="overflow-hidden border border-white/10"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                        alt={video.title}
                        className="aspect-video w-full object-cover"
                      />

                      <div className="p-4">
                        <h4 className="font-display text-xl">
                          {video.title}
                        </h4>

                        <p className="mt-2 text-sm text-white/40">
                          {video.description}
                        </p>

                        <button
                          onClick={() => deleteVideo(video.id)}
                          className="mt-5 text-xs tracking-widest text-blood hover:text-white"
                        >
                          DELETE VIDEO ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeSection === "INSTAGRAM" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      CONTENT MANAGEMENT
    </p>

    <h2 className="mt-4 font-display text-6xl">
      INSTAGRAM<span className="text-blood">.</span>
    </h2>

    <p className="mt-3 text-white/40">
      Save and manage your favourite Instagram Reels.
    </p>

    <form
      onSubmit={addInstagramReel}
      className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
    >
      <h3 className="font-display text-2xl">SAVE A REEL</h3>

      <input
        required
        type="url"
        value={instagramUrl}
        onChange={(e) => setInstagramUrl(e.target.value)}
        placeholder="Paste Instagram Reel URL"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <input
        value={instagramTitle}
        onChange={(e) => setInstagramTitle(e.target.value)}
        placeholder="Reel title (optional)"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <input
  type="url"
  value={instagramThumbnail}
  onChange={(e) => setInstagramThumbnail(e.target.value)}
  placeholder="Thumbnail image URL (optional)"
  className="w-full border border-white/10 bg-white/5 p-4 outline-none"
/>

      <button className="bg-blood px-6 py-4 text-xs tracking-widest">
        + SAVE REEL
      </button>
    </form>

    <div className="mt-14">
      <h3 className="font-display text-3xl">
        SAVED REELS ({instagramReels.length})
      </h3>

      {instagramReels.length === 0 ? (
        <p className="mt-6 text-white/40">
          No Instagram Reels saved yet.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {instagramReels.map((reel) => (
           <div
  key={reel.id}
  className="border border-white/10 p-5"
>
  {reel.thumbnail && (
    <img
      src={reel.thumbnail}
      alt={reel.title}
      className="mb-4 aspect-[9/16] w-full object-cover"
    />
  )}

  <p className="font-display text-xl">
    {reel.title}
  </p>

              <a
                href={reel.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 block break-all text-xs text-white/40 hover:text-blood"
              >
                {reel.url}
              </a>

              <button
                type="button"
                onClick={() => deleteInstagramReel(reel.id)}
                className="mt-5 text-xs tracking-widest text-blood hover:text-white"
              >
                DELETE REEL ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  </>
)}


        {activeSection === "PROJECTS" && (
          <>
            <p className="text-xs tracking-[0.3em] text-blood">
              CONTENT MANAGEMENT
            </p>

            <h2 className="mt-4 font-display text-6xl">
              PROJECTS<span className="text-blood">.</span>
            </h2>

            <p className="mt-3 text-white/40">
              Add and manage the projects shown on your website.
            </p>

            <form
              onSubmit={addProject}
              className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
            >
              <h3 className="font-display text-2xl">ADD NEW PROJECT</h3>

              <input
                required
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
                placeholder="Project name"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <textarea
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, description: e.target.value })
                }
                placeholder="Short description"
                rows={3}
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <input
                value={projectForm.tags}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, tags: e.target.value })
                }
                placeholder="Tech used, separated by commas (React, Tailwind)"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <input
                value={projectForm.live}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, live: e.target.value })
                }
                placeholder="Live link (optional)"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

              <input
                value={projectForm.github}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, github: e.target.value })
                }
                placeholder="GitHub link (optional)"
                className="w-full border border-white/10 bg-white/5 p-4 outline-none"
              />

                     <div>
  <p className="text-xs tracking-widest text-white/40">
    THUMBNAIL (OPTIONAL)
  </p>

  <input
    type="text"
    value={projectForm.thumbnail}
    onChange={(e) =>
      setProjectForm({
        ...projectForm,
        thumbnail: e.target.value,
      })
    }
    placeholder="/projects/boxoffice.jpg"
    className="mt-3 w-full border border-white/10 bg-white/5 p-4 outline-none"
  />

  {projectForm.thumbnail && (
    <img
      src={projectForm.thumbnail}
      alt="Thumbnail preview"
      className="mt-3 aspect-video w-full max-w-xs object-cover"
    />
  )}
</div>

              <button className="bg-blood px-6 py-4 text-xs tracking-widest">
                + ADD PROJECT
              </button>
            </form>

            <div className="mt-14">
              <h3 className="font-display text-3xl">
                YOUR PROJECTS ({projects.length})
              </h3>

              {projects.length === 0 ? (
                <p className="mt-6 text-white/40">No projects added yet.</p>
              ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className="border border-white/10 p-5"
                    >
                                            {project.thumbnail && (
                        <img
                          src={project.thumbnail}
                          alt={project.title}
                          className="mb-4 aspect-video w-full object-cover"
                        />
                      )}
                      <h4 className="font-display text-2xl">
                        {project.title}
                      </h4>

                      <p className="mt-2 text-sm text-white/40">
                        {project.description}
                      </p>

                      {project.tags?.length > 0 && (
                        <p className="mt-3 text-xs tracking-widest text-white/50">
                          {project.tags.join(" · ")}
                        </p>
                      )}

                      <button
                        onClick={() => deleteProject(project.id)}
                        className="mt-5 text-xs tracking-widest text-blood hover:text-white"
                      >
                        DELETE PROJECT ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
{activeSection === "MOVIE DIARY" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      CONTENT MANAGEMENT
    </p>

    <h2 className="mt-4 font-display text-6xl">
      MOVIE DIARY<span className="text-blood">.</span>
    </h2>

    <p className="mt-3 text-white/40">
      Manage your movie collection and reviews.
    </p>

   <div className="mt-10 max-w-3xl border border-white/10 p-6">
  <h3 className="font-display text-2xl">FIND MOVIES ON TMDB</h3>

  <form onSubmit={searchTMDb} className="mt-5 flex flex-col gap-3 sm:flex-row">
    <input
      value={tmdbSearch}
      onChange={(e) => setTmdbSearch(e.target.value)}
      placeholder="Search movie title..."
      className="min-w-0 flex-1 border border-white/10 bg-white/5 p-4 outline-none"
    />

    <button
      type="submit"
      disabled={tmdbLoading}
      className="bg-blood px-6 py-4 text-xs tracking-widest"
    >
      {tmdbLoading ? "SEARCHING..." : "SEARCH"}
    </button>
  </form>

  {tmdbError && (
    <p className="mt-4 text-sm text-red-400">{tmdbError}</p>
  )}

  <div className="mt-6 grid gap-5 sm:grid-cols-2">
    {tmdbResults.map((movie) => (
      <div key={movie.id} className="flex gap-4 border border-white/10 p-3">
        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
            alt={movie.title}
            className="w-24 self-start object-cover"
          />
        )}

        <div className="min-w-0">
          <h4 className="font-display text-xl">{movie.title}</h4>
          <p className="mt-1 text-xs text-white/40">
            {movie.release_date?.slice(0, 4) || "Year unknown"}
          </p>
          <p className="mt-2 text-xs text-white/50">
            ★ {movie.vote_average?.toFixed(1) || "N/A"}
          </p>

          <button
            type="button"
            onClick={() => addTMDbMovie(movie)}
            className="mt-4 bg-blood px-4 py-2 text-xs tracking-widest"
          >
            + ADD TO DIARY
          </button>
        </div>
      </div>
    ))}
  </div>
</div>
{editingMovieId && (
  <form
    onSubmit={saveMovie}
    className="mt-10 max-w-2xl space-y-4 border border-blood p-6"
  >
    <h3 className="font-display text-2xl">EDIT MOVIE</h3>

    <input
      required
      placeholder="Movie title"
      value={movieForm.title}
      onChange={(e) =>
        setMovieForm({ ...movieForm, title: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <input
      placeholder="Release year"
      value={movieForm.year}
      onChange={(e) =>
        setMovieForm({ ...movieForm, year: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <input
      placeholder="Genre"
      value={movieForm.genre}
      onChange={(e) =>
        setMovieForm({ ...movieForm, genre: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <input
      placeholder="Poster URL"
      value={movieForm.poster}
      onChange={(e) =>
        setMovieForm({ ...movieForm, poster: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <input
      type="number"
      min="0"
      max="10"
      step="0.1"
      placeholder="Your rating"
      value={movieForm.rating}
      onChange={(e) =>
        setMovieForm({ ...movieForm, rating: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <textarea
      rows={4}
      placeholder="Your review"
      value={movieForm.review}
      onChange={(e) =>
        setMovieForm({ ...movieForm, review: e.target.value })
      }
      className="w-full border border-white/10 bg-white/5 p-4 outline-none"
    />

    <label className="flex items-center gap-3 text-sm text-white/60">
      <input
        type="checkbox"
        checked={movieForm.favorite}
        onChange={(e) =>
          setMovieForm({ ...movieForm, favorite: e.target.checked })
        }
      />
      Mark as favourite
    </label>

    <div className="flex gap-3">
      <button className="bg-blood px-6 py-3 text-xs tracking-widest">
        SAVE CHANGES
      </button>

      <button
        type="button"
        onClick={() => {
          setMovieForm(emptyMovie);
          setEditingMovieId(null);
        }}
        className="border border-white/20 px-6 py-3 text-xs tracking-widest"
      >
        CANCEL
      </button>
    </div>
  </form>
)}

    <div className="mt-14">
      <h3 className="font-display text-3xl">
        YOUR MOVIES ({movies.length})
      </h3>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {movies.map((movie) => (
          <div key={movie.id} className="border border-white/10 p-4">
            {movie.poster && (
              <img src={movie.poster} alt={movie.title}
                className="mb-4 aspect-[2/3] w-full object-cover"
              />
            )}

            <h4 className="font-display text-2xl">{movie.title}</h4>
            <p className="mt-2 text-sm text-white/40">
              {movie.year} · {movie.genre}
            </p>
            <p className="mt-2 text-sm text-blood">
              ★ {movie.rating}/10 {movie.favorite ? " · ♥ Favourite" : ""}
            </p>

            <div className="mt-5 flex gap-4">
              <button
  type="button"
  onClick={() => editMovie(movie)}
  className="cursor-pointer border border-white/20 px-4 py-2 text-xs tracking-widest text-white transition hover:border-blood hover:text-blood"
>
  EDIT
</button>

              <button onClick={() => deleteMovie(movie.id)}
                className="text-xs tracking-widest text-blood">
                DELETE
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </>
)}

{activeSection === "WATCHLIST" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      CONTENT MANAGEMENT
    </p>

    <h2 className="mt-4 font-display text-6xl">
      WATCHLIST<span className="text-blood">.</span>
    </h2>

    <p className="mt-3 text-white/40">
      Manage the movies visitors can see in your Watchlist.
    </p>

    <div className="mt-10 max-w-3xl border border-white/10 p-6">
      <h3 className="font-display text-2xl">FIND MOVIES ON TMDB</h3>

      <form onSubmit={searchTMDb} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          value={tmdbSearch}
          onChange={(e) => setTmdbSearch(e.target.value)}
          placeholder="Search movie title..."
          className="min-w-0 flex-1 border border-white/10 bg-white/5 p-4 outline-none"
        />

        <button
          type="submit"
          disabled={tmdbLoading}
          className="bg-blood px-6 py-4 text-xs tracking-widest"
        >
          {tmdbLoading ? "SEARCHING..." : "SEARCH"}
        </button>
      </form>

      {tmdbError && (
        <p className="mt-4 text-sm text-red-400">{tmdbError}</p>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {tmdbResults.map((movie) => (
          <div key={movie.id} className="flex gap-4 border border-white/10 p-3">
            {movie.poster_path && (
              <img
                src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                alt={movie.title}
                className="w-24 self-start object-cover"
              />
            )}

            <div className="min-w-0">
              <h4 className="font-display text-xl">{movie.title}</h4>
              <p className="mt-1 text-xs text-white/40">
                {movie.release_date?.slice(0, 4) || "Year unknown"}
              </p>

              <button
                type="button"
                onClick={() => addToAdminWatchlist(movie)}
                className="mt-4 bg-blood px-4 py-2 text-xs tracking-widest"
              >
                + ADD TO WATCHLIST
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="mt-14">
      <h3 className="font-display text-3xl">
        YOUR WATCHLIST ({watchlist.length})
      </h3>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {watchlist.map((movie) => (
          <div key={movie.id} className="border border-white/10 p-4">
            {movie.poster && (
              <img
                src={movie.poster}
                alt={movie.title}
                className="mb-4 aspect-[2/3] w-full object-cover"
              />
            )}

            <h4 className="font-display text-2xl">{movie.title}</h4>

            <p className="mt-2 text-sm text-white/40">
              {movie.year} · {movie.genre}
            </p>

            <button
              type="button"
              onClick={() => removeFromAdminWatchlist(movie.id)}
              className="mt-5 border border-blood px-4 py-2 text-xs tracking-widest text-blood"
            >
              REMOVE
            </button>
          </div>
        ))}
      </div>
    </div>
  </>
)}
{activeSection === "PERSONAL STATUS" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      WEBSITE MANAGEMENT
    </p>

    <h2 className="mt-4 font-display text-6xl">
      PERSONAL STATUS<span className="text-blood">.</span>
    </h2>

    <form
      onSubmit={saveCurrentlyWatching}
      className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
    >
      <h3 className="font-display text-2xl">CURRENTLY WATCHING</h3>

      <input
        value={currentlyWatching.title}
        onChange={(e) =>
          setCurrentlyWatching({
            ...currentlyWatching,
            title: e.target.value,
          })
        }
        placeholder="Movie or TV show title"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <input
        value={currentlyWatching.year}
        onChange={(e) =>
          setCurrentlyWatching({
            ...currentlyWatching,
            year: e.target.value,
          })
        }
        placeholder="Release year"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <button className="bg-blood px-6 py-4 text-xs tracking-widest">
        SAVE STATUS
      </button>
    </form>

    <form
      onSubmit={saveCurrentlyListening}
      className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
    >
      <h3 className="font-display text-2xl">CURRENTLY LISTENING</h3>

      <input
        value={currentlyListening.title}
        onChange={(e) =>
          setCurrentlyListening({
            ...currentlyListening,
            title: e.target.value,
          })
        }
        placeholder="Song title"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <input
        value={currentlyListening.artist}
        onChange={(e) =>
          setCurrentlyListening({
            ...currentlyListening,
            artist: e.target.value,
          })
        }
        placeholder="Artist name"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <button className="bg-blood px-6 py-4 text-xs tracking-widest">
        SAVE LISTENING STATUS
        </button>
    </form>

    <form
      onSubmit={saveCurrentlyCreating}
      className="mt-10 max-w-2xl space-y-4 border border-white/10 p-6"
    >
      <h3 className="font-display text-2xl">CURRENTLY CREATING</h3>

      <input
        value={currentlyCreating.title}
        onChange={(e) =>
          setCurrentlyCreating({
            ...currentlyCreating,
            title: e.target.value,
          })
        }
        placeholder="Project title"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <input
        value={currentlyCreating.detail}
        onChange={(e) =>
          setCurrentlyCreating({
            ...currentlyCreating,
            detail: e.target.value,
          })
        }
        placeholder="Short project description"
        className="w-full border border-white/10 bg-white/5 p-4 outline-none"
      />

      <button className="bg-blood px-6 py-4 text-xs tracking-widest">
        SAVE CREATING STATUS
      </button>
    </form>
  </>
)}
{activeSection === "MOVIE RECOMMENDATIONS" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      VISITOR SUGGESTIONS
    </p>

    <h2 className="mt-4 font-display text-6xl">
      MOVIE RECOMMENDATIONS<span className="text-blood">.</span>
    </h2>

    <p className="mt-3 text-white/40">
      Movies visitors think you should watch.
    </p>

    {recommendationsLoading ? (
      <p className="mt-8 text-white/40">
        LOADING RECOMMENDATIONS...
      </p>
    ) : recommendations.length === 0 ? (
      <p className="mt-8 border border-dashed border-white/15 p-8 text-white/40">
        No visitor recommendations yet.
      </p>
    ) : (
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((recommendation) => (
          <article
            key={recommendation.id}
            className="border border-white/10 p-4"
          >
            {recommendation.poster && (
              <img
                src={recommendation.poster}
                alt={recommendation.title}
                className="mb-4 aspect-[2/3] w-full object-cover"
              />
            )}

            <h3 className="font-display text-2xl">
              {recommendation.title}
            </h3>

            <p className="mt-2 text-sm text-white/40">
              {recommendation.year || "Year unknown"}
            </p>

            <p className="mt-2 text-xs text-white/40">
              RECOMMENDED BY: {recommendation.recommendedBy}
            </p>

            <p className="mt-2 text-xs text-white/30">
              {new Date(recommendation.date).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    )}
  </>
)}


{activeSection === "MUSIC CORNER" && (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">MUSIC CORNER</h2>

    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => setMusicType("songs")}
        className={musicType === "songs" ? "bg-white text-black px-4 py-2 rounded" : "border px-4 py-2 rounded"}
      >
        SONGS
      </button>

      <button
        type="button"
        onClick={() => setMusicType("albums")}
        className={musicType === "albums" ? "bg-white text-black px-4 py-2 rounded" : "border px-4 py-2 rounded"}
      >
        ALBUMS
      </button>
    </div>

    <form onSubmit={addMusicItem} className="space-y-3">
  {musicType === "albums" && (
    <input
      placeholder="Release year"
      value={musicForm.year}
      onChange={(e) => setMusicForm({ ...musicForm, year: e.target.value })}
      className="w-full border rounded p-3"
    />
  )}

      <input
        placeholder="Cover image URL"
        value={musicForm.cover}
        onChange={(e) => setMusicForm({ ...musicForm, cover: e.target.value })}
        className="w-full border rounded p-3"
      />

     <input
  required
placeholder={
  musicType === "songs"
    ? "YouTube video link"
    : "YouTube / YouTube Music playlist link"
}
  value={musicForm.link}
        onChange={(e) => setMusicForm({ ...musicForm, link: e.target.value })}
        className="w-full border rounded p-3"
      />

      <textarea
        placeholder="Description (optional)"
        value={musicForm.description}
        onChange={(e) => setMusicForm({ ...musicForm, description: e.target.value })}
        className="w-full border rounded p-3"
      />

      <button type="submit" className="px-5 py-3 rounded bg-white text-black font-bold">
        ADD {musicType === "songs" ? "SONG" : "ALBUM"}
      </button>
    </form>

    <div className="space-y-3">
      <h3 className="text-xl font-semibold">
        SAVED {musicType.toUpperCase()} ({musicType === "songs" ? songs.length : albums.length})
      </h3>

      {(musicType === "songs" ? songs : albums).map((item) => (
        <div key={item.id} className="flex items-center gap-4 border rounded p-3">
          {item.cover && (
            <img src={item.cover} alt={item.title} className="w-16 h-16 object-cover rounded" />
          )}

          <div className="flex-1 min-w-0">
            <p className="font-semibold">{item.title}</p>
            {item.year && <p className="text-sm opacity-70">{item.year}</p>}
          </div>

          <button
            type="button"
            onClick={() => deleteMusicItem(musicType, item.id)}
            className="text-red-500 border border-red-500 rounded px-3 py-2"
          >
            DELETE
          </button>
        </div>
      ))}
    </div>
  </div>
)}

{activeSection !== "OVERVIEW" &&
activeSection !== "YOUTUBE" &&
activeSection !== "INSTAGRAM" &&
activeSection !== "MOVIE DIARY" &&
activeSection !== "WATCHLIST" &&
activeSection !== "MOVIE RECOMMENDATIONS" &&
activeSection !== "PERSONAL STATUS" &&
activeSection !== "MUSIC CORNER" && (
  <>
  
    <h2 className="mt-4 font-display text-6xl">
      {activeSection}<span className="text-blood">.</span>
    </h2>

    <p className="mt-4 text-white/40">
      We'll build this management section next.
    </p>
  </>
)}
</main>
    </div>
  );
}
