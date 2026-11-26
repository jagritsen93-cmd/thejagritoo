
import { useState, useEffect } from "react";
const STORAGE_KEY = "thejagritoo-youtube-videos";
const MOVIE_STORAGE_KEY = "thejagritoo-movie-diary";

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
  const [videos, setVideos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
const [movies, setMovies] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem(MOVIE_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
});

const [movieForm, setMovieForm] = useState(emptyMovie);
const [editingMovieId, setEditingMovieId] = useState(null);
const [tmdbSearch, setTmdbSearch] = useState("");
const [tmdbLoading, setTmdbLoading] = useState(false);
const [tmdbError, setTmdbError] = useState("");
const [tmdbResults, setTmdbResults] = useState([]);
const [currentlyWatching, setCurrentlyWatching] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("thejagritoo-currently-watching")
    ) || { title: "", year: "" };
  } catch {
    return { title: "", year: "" };
  }
});

const [currentlyListening, setCurrentlyListening] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("thejagritoo-currently-listening")
    ) || { title: "", artist: "" };
  } catch {
    return { title: "", artist: "" };
  }
});
const saveCurrentlyWatching = (e) => {
  e.preventDefault();

  localStorage.setItem(
    "thejagritoo-currently-watching",
    JSON.stringify(currentlyWatching)
  );

  alert("Currently Watching updated!");
};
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

  const saveCurrentlyListening = (e) => {
  e.preventDefault();

  localStorage.setItem(
    "thejagritoo-currently-listening",
    JSON.stringify(currentlyListening)
  );

  window.dispatchEvent(
    new CustomEvent("jagritoo-status-update", {
      detail: {
        type: "listening",
        song: currentlyListening,
      },
    })
  );

  alert("Currently Listening updated!");
};

  const addVideo = (e) => {
    e.preventDefault();

    const videoId = getVideoId(url.trim());

    if (!videoId) {
      alert("Please enter a valid YouTube link.");
      return;
    }

    const newVideo = {
      id: Date.now(),
      videoId,
      title: title.trim() || "Untitled Video",
      description: description.trim(),
    };

    const updatedVideos = [newVideo, ...videos];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVideos));
    setVideos(updatedVideos);

    setTitle("");
    setUrl("");
    setDescription("");

    alert("Video added successfully!");
  };

  const deleteVideo = (id) => {
    const updatedVideos = videos.filter((video) => video.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVideos));
    setVideos(updatedVideos);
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
  const saveMovie = (e) => {
  e.preventDefault();

  const movie = {
    ...movieForm,
    id: editingMovieId || crypto.randomUUID(),
    rating: Number(movieForm.rating),
    favorite: Boolean(movieForm.favorite),
  };

  const updatedMovies = editingMovieId
    ? movies.map((item) => item.id === editingMovieId ? movie : item)
    : [movie, ...movies];

  localStorage.setItem(MOVIE_STORAGE_KEY, JSON.stringify(updatedMovies));
  setMovies(updatedMovies);
  setMovieForm(emptyMovie);
  setEditingMovieId(null);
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

const deleteMovie = (id) => {
  if (!window.confirm("Delete this movie?")) return;

  const updatedMovies = movies.filter((movie) => movie.id !== id);

  localStorage.setItem(MOVIE_STORAGE_KEY, JSON.stringify(updatedMovies));
  setMovies(updatedMovies);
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
  if (movies.some((item) => item.tmdbId === movie.id)) {
    alert("This movie is already in your diary!");
    return;
  }

  try {
    const response = await fetch(`/api/movies/${movie.id}`);
    const details = await response.json();

    if (!response.ok) {
      throw new Error("Could not load movie details");
    }

    const movieData = {
      id: crypto.randomUUID(),
      tmdbId: details.id,
      title: details.title,
      year: details.release_date?.slice(0, 4) || "",
      genre: details.genres?.map((genre) => genre.name).join(", ") || "",
      poster: details.poster_path
        ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
        : "",
      rating: 8,
      tmdbRating: details.vote_average || 0,
      overview: details.overview || "",
      review: "",
      favorite: false,
    };

    const updatedMovies = [movieData, ...movies];

    localStorage.setItem(MOVIE_STORAGE_KEY, JSON.stringify(updatedMovies));
    setMovies(updatedMovies);
  } catch (error) {
    alert(error.message || "Could not add movie.");
  }
};

 const sections = [
  "OVERVIEW",
  "YOUTUBE",
  "MOVIE DIARY",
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
          onClick={() => setLoggedIn(false)}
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
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video title"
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
  </>
)}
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

{activeSection !== "OVERVIEW" &&
 activeSection !== "YOUTUBE" &&
 activeSection !== "MOVIE DIARY" &&
 activeSection !== "MOVIE RECOMMENDATIONS" &&
 activeSection !== "PERSONAL STATUS" && (
  <>
    <p className="text-xs tracking-[0.3em] text-blood">
      COMING NEXT
    </p>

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
