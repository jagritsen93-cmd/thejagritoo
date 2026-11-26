
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Heart,
  Star,
  X,
  Trash2,
  Pencil,
  Film,
  Clapperboard,
} from "lucide-react";

const STORAGE_KEY = "thejagritoo-movie-diary";
const WATCHLIST_KEY = "thejagritoo-movie-watchlist";
const CURRENTLY_WATCHING_KEY = "thejagritoo-currently-watching";

const emptyMovie = {
  title: "",
  year: "",
  genre: "",
  poster: "",
  rating: "8",
  review: "",
  favorite: false,
};

export default function MovieDiary() {
  const [movies, setMovies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [watchlist, setWatchlist] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem(WATCHLIST_KEY)) || [];
  } catch {
    return [];
  }
});

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [tmdbSearch, setTmdbSearch] = useState("");
  const [tmdbResults, setTmdbResults] = useState([]);
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [tmdbError, setTmdbError] = useState("");
  const [selectedTmdb, setSelectedTmdb] = useState(null);
  const [tmdbDetailsLoading, setTmdbDetailsLoading] = useState(false);
  const [form, setForm] = useState(emptyMovie);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
}, [watchlist]);

  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" ||
      (filter === "FAVORITES" && movie.favorite);

    return matchesSearch && matchesFilter;
  });

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyMovie);
    setShowForm(true);
  };

  const openEditForm = (movie) => {
    setEditingId(movie.id);
    setForm({
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      poster: movie.poster,
      rating: String(movie.rating),
      review: movie.review,
      favorite: movie.favorite,
    });
    setSelectedMovie(null);
    setShowForm(true);
  };

  const handleSave = (event) => {
    event.preventDefault();

    const movieData = {
      ...form,
      id: editingId || crypto.randomUUID(),
      rating: Number(form.rating),
      favorite: Boolean(form.favorite),
    };

    if (editingId) {
      setMovies((previous) =>
        previous.map((movie) =>
          movie.id === editingId ? movieData : movie
        )
      );
    } else {
      setMovies((previous) => [movieData, ...previous]);
    }

    setShowForm(false);
    setForm(emptyMovie);
    setEditingId(null);
  };

  const deleteMovie = (id) => {
    if (!window.confirm("Delete this movie from your diary?")) return;

    setMovies((previous) =>
      previous.filter((movie) => movie.id !== id)
    );
    setSelectedMovie(null);
  };
  const markCurrentlyWatching = (movie) => {
  const currentMovie = {
    id: movie.id,
    title: movie.title,
    poster: movie.poster,
    year: movie.year,
  };

  localStorage.setItem(
    CURRENTLY_WATCHING_KEY,
    JSON.stringify(currentMovie)
  );

  window.dispatchEvent(
    new CustomEvent("jagritoo-status-update", {
      detail: {
        type: "watching",
        movie: currentMovie,
      },
    })
  );

  setSelectedMovie(null);
};

  const toggleFavorite = (id) => {
    setMovies((previous) =>
      previous.map((movie) =>
        movie.id === id
          ? { ...movie, favorite: !movie.favorite }
          : movie
      )
    );

    setSelectedMovie((current) =>
      current?.id === id
        ? { ...current, favorite: !current.favorite }
        : current
    );
  };
  const recommendMovie = async (movie) => {
  const confirmed = window.confirm(
    `Recommend "${movie.title}" to Jagrit?`
  );

  if (!confirmed) return;

  try {
    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        movieId: movie.id,
        title: movie.title,
        year: movie.release_date?.slice(0, 4) || "",
        poster: movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Recommendation failed");
    }

    alert("Thanks! Your movie recommendation has been sent.");
  } catch (error) {
    console.error("Recommendation error:", error);
    alert("Could not send recommendation. Please try again.");
  }
};
    const searchTMDb = async (event) => {
  event.preventDefault();

  if (!tmdbSearch.trim()) return;

  setTmdbLoading(true);
  setTmdbError("");
  setTmdbResults([]);

  try {
    const response = await fetch(
      `/api/movies/search?query=${encodeURIComponent(tmdbSearch)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Search failed");
    }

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

const openTMDbDetails = async (movie) => {
  setSelectedTmdb({ ...movie, loading: true });

  try {
    const response = await fetch(`/api/movies/${movie.id}`);
    const details = await response.json();

    if (!response.ok) {
      throw new Error(details.error || "Could not load details");
    }

    setSelectedTmdb(details);
  } catch (error) {
    setSelectedTmdb({ ...movie, detailError: error.message });
  }
};

const addTMDbMovie = (movie) => {
  const tmdbId = movie.id || movie.tmdbId;

  if (movies.some((item) => item.tmdbId === tmdbId)) {
    alert("This movie is already in your diary!");
    return;
  }

  const movieData = {
    id: crypto.randomUUID(),
    tmdbId,
    title: movie.title,
    year: movie.release_date?.slice(0, 4) || movie.year || "",
    genre: movie.genres
      ? movie.genres.map((genre) => genre.name).join(", ")
      : "",
    poster: movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : movie.poster || "",
    rating: 8,
    tmdbRating: movie.vote_average || movie.tmdbRating || 0,
    overview: movie.overview || "",
    review: "",
    favorite: false,
  };

  setMovies((previous) => [movieData, ...previous]);
  setWatchlist((previous) =>
    previous.filter((item) => item.tmdbId !== tmdbId)
  );
  setSelectedTmdb(null);
};

const addToWatchlist = (movie) => {
  const tmdbId = movie.id || movie.tmdbId;

  const alreadyInDiary = movies.some(
    (item) => item.tmdbId === tmdbId
  );

  const alreadyInWatchlist = watchlist.some(
    (item) => item.tmdbId === tmdbId
  );

  if (alreadyInDiary || alreadyInWatchlist) {
    alert("This movie is already in your collection!");
    return;
  }

  const movieData = {
    id: crypto.randomUUID(),
    tmdbId,
    title: movie.title,
    year: movie.release_date?.slice(0, 4) || movie.year || "",
    genre: movie.genres
      ? movie.genres.map((genre) => genre.name).join(", ")
      : "",
    poster: movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : movie.poster || "",
    tmdbRating: movie.vote_average || movie.tmdbRating || 0,
    overview: movie.overview || "",
  };

  setWatchlist((previous) => [movieData, ...previous]);
  setSelectedTmdb(null);
};

const removeFromWatchlist = (id) => {
  setWatchlist((previous) =>
    previous.filter((movie) => movie.id !== id)
  );
};

const moveToDiary = (movie) => {
  const movieData = {
    ...movie,
    id: crypto.randomUUID(),
    rating: 8,
    review: "",
    favorite: false,
  };

  setMovies((previous) => [movieData, ...previous]);
  setWatchlist((previous) =>
    previous.filter((item) => item.id !== movie.id)
  );
};
  const averageRating = movies.length
    ? (
        movies.reduce((sum, movie) => sum + movie.rating, 0) /
        movies.length
      ).toFixed(1)
    : "—";

// FAVORITE GENRE
const genreCounts = {};

movies.forEach((movie) => {
  if (!movie.genre) return;

  movie.genre.split(",").forEach((genre) => {
    const name = genre.trim();
    if (name) {
      genreCounts[name] = (genreCounts[name] || 0) + 1;
    }
  });
});

const favoriteGenre =
  Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

// HIGHEST RATED MOVIE
const highestRatedMovie = [...movies].sort(
  (a, b) => Number(b.rating) - Number(a.rating)
)[0];



  return (
    <section
      id="films"
      className="scroll-mt-20 border-t border-white/10 bg-[#090909] px-6 py-24 md:px-12 md:py-32 lg:px-20"
    >
      {/* HEADER */}
      <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="mb-5 text-xs tracking-[0.3em] text-blood">
            03 — STORIES ON SCREEN
          </p>

          <h2 className="font-display text-7xl leading-none md:text-9xl">
            FILM DIARY<span className="text-blood">.</span>
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/45">
            Every movie leaves something behind. Here are the stories
            I've watched, loved and kept with me.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex w-fit items-center gap-3 bg-blood px-6 py-4 text-xs tracking-widest transition hover:bg-white hover:text-black"
        >
          <Plus size={17} />
          ADD A MOVIE
        </button>
      </div>

{/* TMDB MOVIE DISCOVERY */}
<div className="mb-16 border border-white/10 bg-[#111111] p-5 md:p-8">
  <div className="mb-6">
    <p className="text-xs tracking-[0.3em] text-blood">
      DISCOVER SOMETHING NEW
    </p>
    <h3 className="mt-2 font-display text-4xl md:text-5xl">
      FIND YOUR NEXT FILM.
    </h3>
    <p className="mt-3 text-sm text-white/40">
      Search millions of movies and add your favorites to your diary.
    </p>
  </div>

  <form onSubmit={searchTMDb} className="flex gap-3">
    <input
      value={tmdbSearch}
      onChange={(event) => setTmdbSearch(event.target.value)}
      placeholder="Search movies... e.g. Interstellar"
      className="min-w-0 flex-1 border border-white/15 bg-black px-4 py-4 text-sm text-white outline-none focus:border-blood"
    />

    <button
      type="submit"
      disabled={tmdbLoading}
      className="flex items-center gap-2 bg-blood px-5 py-4 text-xs tracking-widest transition hover:bg-white hover:text-black disabled:opacity-50"
    >
      <Search size={16} />
      <span className="hidden sm:inline">
        {tmdbLoading ? "SEARCHING..." : "SEARCH"}
      </span>
    </button>
  </form>

  {tmdbLoading && (
    <p className="mt-6 text-sm text-white/50">
      Searching TMDb...
    </p>
  )}

  {tmdbError && (
    <p className="mt-6 text-sm text-blood">{tmdbError}</p>
  )}

  {tmdbResults.length > 0 && (
    <div className="mt-8">
      <p className="mb-5 text-xs tracking-widest text-white/40">
        SEARCH RESULTS — {tmdbResults.length} MOVIES
      </p>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {tmdbResults.map((movie) => (
          <article key={movie.id} className="group min-w-0">
            <button
              type="button"
              onClick={() => openTMDbDetails(movie)}
              className="block w-full overflow-hidden bg-[#202020]"
            >
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={`${movie.title} poster`}
                  loading="lazy"
                  className="aspect-[2/3] w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center">
                  <Film size={32} className="text-blood" />
                </div>
              )}
            </button>

            <h4 className="mt-3 truncate text-sm font-semibold">
              {movie.title}
            </h4>

            <p className="mt-1 text-xs text-white/40">
              {movie.release_date?.slice(0, 4) || "Unknown year"}
            </p>

            <div className="mt-2 flex items-center gap-1 text-xs text-white/60">
              <Star size={12} className="fill-blood text-blood" />
              {movie.vote_average?.toFixed(1) || "N/A"}/10
            </div>

            <div className="mt-3 space-y-2">
 <button
  type="button"
  onClick={() => recommendMovie(movie)}
  className="flex w-full items-center justify-center gap-2 border border-blood px-2 py-3 text-[10px] tracking-widest transition hover:bg-blood"
>
  <Heart size={13} /> RECOMMEND THIS MOVIE
</button>

  
</div>

 
          </article>
        ))}
      </div>
    </div>
  )}
</div>

      {/* STATS */}
     
{/* MOVIE STATISTICS */}
<div className="mb-16 border-y border-white/10 py-10">

  <div className="mb-8">
    <p className="text-xs tracking-[0.3em] text-blood">
      BEHIND THE COLLECTION
    </p>
    <h3 className="mt-2 font-display text-4xl md:text-5xl">
      MY FILM STATISTICS<span className="text-blood">.</span>
    </h3>
  </div>

  {/* MAIN STATS */}
  <div className="grid grid-cols-2 gap-8 md:grid-cols-4">

    <div>
      <p className="font-display text-5xl">{movies.length}</p>
      <p className="mt-2 text-[10px] tracking-widest text-white/40">
        MOVIES LOGGED
      </p>
    </div>

    <div>
      <p className="font-display text-5xl">{averageRating}</p>
      <p className="mt-2 text-[10px] tracking-widest text-white/40">
        AVERAGE RATING
      </p>
    </div>

    <div>
      <p className="font-display text-5xl">
        {movies.filter((movie) => movie.favorite).length}
      </p>
      <p className="mt-2 text-[10px] tracking-widest text-white/40">
        ALL-TIME FAVORITES
      </p>
    </div>

    <div>
      <p className="font-display text-4xl">{favoriteGenre}</p>
      <p className="mt-2 text-[10px] tracking-widest text-white/40">
        FAVORITE GENRE
      </p>
    </div>

  </div>

  {/* EXTRA STATS */}
  <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 md:grid-cols-2">

    <div>
      <p className="mb-3 text-[10px] tracking-widest text-white/40">
        HIGHEST-RATED MOVIE
      </p>

      {highestRatedMovie ? (
        <>
          <h4 className="font-display text-3xl">
            {highestRatedMovie.title}
          </h4>
          <p className="mt-2 flex items-center gap-2 text-sm text-blood">
            <Star size={15} className="fill-blood" />
            {highestRatedMovie.rating}/10
          </p>
        </>
      ) : (
        <p className="text-white/40">No movies added yet.</p>
      )}
    </div>

    

  </div>

  </div>

      {/* SEARCH AND FILTERS */}
      <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={17}
            className="absolute left-0 top-1/2 -translate-y-1/2 text-white/40"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your movie collection..."
            className="w-full border-b border-white/20 bg-transparent py-3 pl-7 pr-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-blood"
          />
        </div>

        <div className="flex gap-5">
          {["ALL", "FAVORITES"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`text-xs tracking-widest transition ${
                filter === item
                  ? "text-blood"
                  : "text-white/40 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* MOVIE GRID */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredMovies.map((movie) => (
            <article key={movie.id} className="group min-w-0">
              <button
                onClick={() => setSelectedMovie(movie)}
                className="relative block w-full overflow-hidden bg-[#171717] text-left"
              >
                {movie.poster ? (
                  <img
                    src={movie.poster}
                    alt={`${movie.title} poster`}
                    className="aspect-[2/3] w-full object-cover transition duration-500 group-hover:scale-105"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex aspect-[2/3] flex-col items-center justify-center bg-gradient-to-br from-[#251116] to-[#111111] p-4 text-center">
                    <Film size={32} className="mb-4 text-blood" />
                    <span className="font-display text-2xl text-white/80">
                      {movie.title}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/20" />

                <span className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/80 px-2 py-1 text-xs">
                  <Star size={12} className="fill-blood text-blood" />
                  {movie.rating}/10
                </span>

                {movie.favorite && (
                  <span className="absolute right-3 top-3 rounded-full bg-black/80 p-2 text-blood">
                    <Heart size={15} className="fill-blood" />
                  </span>
                )}
              </button>

              <div className="mt-3">
  <h3 className="truncate text-sm font-semibold text-white">
    {movie.title}
  </h3>

  <p className="mt-1 text-xs text-white/40">
    {movie.year || "Year unknown"}
    {movie.genre ? ` · ${movie.genre}` : ""}
  </p>

  {movie.tmdbRating > 0 && (
    <p className="mt-1 text-[10px] text-white/40">
      TMDb Rating: {movie.tmdbRating.toFixed(1)}/10
    </p>
  )}
</div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center border border-dashed border-white/15 px-6 text-center">
          <Clapperboard size={38} className="mb-5 text-blood" />

          <h3 className="font-display text-4xl">
            {search || filter === "FAVORITES"
              ? "NO MATCHES FOUND"
              : "YOUR STORY STARTS HERE"}
          </h3>

          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/40">
            {search || filter === "FAVORITES"
              ? "Try another search or switch your filter."
              : "Your movie collection is waiting. Add your first movie and start building your personal film diary."}
          </p>

          {!search && filter === "ALL" && (
            <button
              onClick={openAddForm}
              className="mt-7 flex items-center gap-2 text-xs tracking-widest text-blood transition hover:text-white"
            >
              <Plus size={16} /> ADD YOUR FIRST MOVIE
            </button>
          )}
        </div>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="my-auto w-full max-w-xl border border-white/15 bg-[#111111] p-6 md:p-9"
          >
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs tracking-widest text-blood">
                  YOUR PERSONAL COLLECTION
                </p>
                <h3 className="mt-2 font-display text-4xl">
                  {editingId ? "EDIT MOVIE" : "ADD A MOVIE"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-white/50 transition hover:text-blood"
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="MOVIE TITLE *">
                <input
                   id="movie-title"
                   name="title"
                   requiredvalue={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Interstellar"
                  className="form-input"
                />
              </FormField>

              <FormField label="RELEASE YEAR">
                <input
                  value={form.year}
                  onChange={(event) =>
                    setForm({ ...form, year: event.target.value })
                  }
                  placeholder="e.g. 2024"
                  className="form-input"
                />
              </FormField>

              <FormField label="GENRE">
                <input
                  value={form.genre}
                  onChange={(event) =>
                    setForm({ ...form, genre: event.target.value })
                  }
                  placeholder="e.g. Sci-fi"
                  className="form-input"
                />
              </FormField>

              <FormField label="YOUR RATING (1–10)">
                <input
                  type="number"
                  min="1"
                  max="10"
                  step="0.1"
                  required
                  value={form.rating}
                  onChange={(event) =>
                    setForm({ ...form, rating: event.target.value })
                  }
                  className="form-input"
                />
              </FormField>
            </div>

            <div className="mt-5">
              <FormField label="POSTER IMAGE URL">
                <input
                  type="url"
                  value={form.poster}
                  onChange={(event) =>
                    setForm({ ...form, poster: event.target.value })
                  }
                  placeholder="Paste a poster image URL"
                  className="form-input"
                />
              </FormField>
              <p className="mt-2 text-[10px] text-white/30">
                You can leave this blank for now. We'll add automatic
                movie poster lookup with TMDB later.
              </p>
            </div>

            <div className="mt-5">
              <FormField label="YOUR REVIEW">
                <textarea
                  rows="4"
                  value={form.review}
                  onChange={(event) =>
                    setForm({ ...form, review: event.target.value })
                  }
                  placeholder="What did you think about this movie?"
                  className="form-input resize-y"
                />
              </FormField>
            </div>

            <label className="mt-5 flex items-center gap-3 text-sm text-white/70">
              <input
                type="checkbox"
                checked={form.favorite}
                onChange={(event) =>
                  setForm({ ...form, favorite: event.target.checked })
                }
                className="accent-[#e32636]"
              />
              Add to my all-time favorites
            </label>

            <div className="mt-8 flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-blood px-5 py-4 text-xs tracking-widest transition hover:bg-white hover:text-black"
              >
                {editingId ? "SAVE CHANGES" : "ADD TO MY DIARY"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-white/20 px-5 py-4 text-xs tracking-widest text-white/60 transition hover:border-white"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MOVIE DETAILS */}
      {selectedMovie && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="my-auto w-full max-w-2xl border border-white/15 bg-[#111111] p-6 md:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-8 flex justify-end">
              <button
                onClick={() => setSelectedMovie(null)}
                className="text-white/50 transition hover:text-blood"
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            <div className="grid gap-7 sm:grid-cols-[180px_1fr]">
              <div>
                {selectedMovie.poster ? (
                  <img
                    src={selectedMovie.poster}
                    alt={selectedMovie.title}
                    className="w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center bg-[#251116]">
                    <Film size={40} className="text-blood" />
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs tracking-widest text-blood">
                  MY FILM DIARY
                </p>
                <h3 className="mt-3 font-display text-5xl">
                  {selectedMovie.title}
                </h3>
                <p className="mt-2 text-sm text-white/40">
                  {selectedMovie.year}
                  {selectedMovie.genre ? ` · ${selectedMovie.genre}` : ""}
                </p>

                <div className="mt-6 flex items-center gap-2">
                  <Star size={18} className="fill-blood text-blood" />
                  <span className="font-display text-3xl">
                    {selectedMovie.rating}/10
                  </span>
                </div>

                <p className="mt-7 text-xs tracking-widest text-white/40">
                  MY REVIEW
                </p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/70">
                  {selectedMovie.review || "No review added yet."}
                </p>

                <button
                  onClick={() => toggleFavorite(selectedMovie.id)}
                  className="mt-7 flex items-center gap-2 text-xs tracking-widest text-white/60 transition hover:text-blood"
                >
                  <Heart
                    size={16}
                    className={
                      selectedMovie.favorite
                        ? "fill-blood text-blood"
                        : ""
                    }
                  />
                  {selectedMovie.favorite
                    ? "REMOVE FROM FAVORITES"
                    : "ADD TO FAVORITES"}
                </button>
              </div>
            </div>

            
              <button
                onClick={() => openEditForm(selectedMovie)}
                className="flex items-center gap-2 border border-white/20 px-5 py-3 text-xs tracking-widest transition hover:border-blood hover:text-blood"
              >
                <Pencil size={14} /> EDIT MOVIE
              </button>
              <div className="mt-10 flex flex-wrap gap-3 border-t border-white/10 pt-6">

  <button
    onClick={() => markCurrentlyWatching(selectedMovie)}
    className="flex items-center gap-2 bg-blood px-5 py-3 text-xs tracking-widest transition hover:bg-white hover:text-black"
  >
    <Film size={14} /> SET AS CURRENTLY WATCHING
  </button>

  <button
    onClick={() => deleteMovie(selectedMovie.id)}
    className="flex items-center gap-2 border border-white/20 px-5 py-3 text-xs tracking-widest text-white/50 transition hover:border-red-500 hover:text-red-500"
  >
    <Trash2 size={14} /> DELETE
  </button>
</div>
          </div>
        </div>
        
      )}

{/* TMDB MOVIE DETAILS */}
{selectedTmdb && (
  <div
    className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/90 p-4 backdrop-blur-sm"
    onClick={() => setSelectedTmdb(null)}
  >
    <div
      className="my-auto w-full max-w-2xl border border-white/15 bg-[#111111] p-6 md:p-9"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setSelectedTmdb(null)}
          aria-label="Close details"
          className="text-white/50 hover:text-blood"
        >
          <X />
        </button>
      </div>

      <div className="grid gap-7 sm:grid-cols-[180px_1fr]">
        <div>
          {selectedTmdb.poster_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w500${selectedTmdb.poster_path}`}
              alt={selectedTmdb.title}
              className="w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[2/3] items-center justify-center bg-[#251116]">
              <Film size={40} className="text-blood" />
            </div>
          )}
        </div>

        <div>
          <p className="text-xs tracking-widest text-blood">
            TMDB MOVIE DETAILS
          </p>

          <h3 className="mt-3 font-display text-4xl md:text-5xl">
            {selectedTmdb.title}
          </h3>

          <p className="mt-3 text-sm text-white/40">
            {selectedTmdb.release_date || "Release date unavailable"}
          </p>

          <div className="mt-5 flex items-center gap-2">
            <Star size={17} className="fill-blood text-blood" />
            {selectedTmdb.vote_average?.toFixed(1) || "N/A"}/10
          </div>

          {selectedTmdb.genres && (
            <p className="mt-4 text-xs text-white/50">
              {selectedTmdb.genres.map((g) => g.name).join(" · ")}
            </p>
          )}

          {selectedTmdb.runtime > 0 && (
            <p className="mt-3 text-xs text-white/40">
              {selectedTmdb.runtime} minutes
            </p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs tracking-widest text-white/40">
          SYNOPSIS
        </p>

        <p className="mt-3 text-sm leading-relaxed text-white/65">
          {selectedTmdb.loading
            ? "Loading movie details..."
            : selectedTmdb.detailError ||
              selectedTmdb.overview ||
              "No synopsis available."}
        </p>
      </div>

     <div className="mt-8 grid grid-cols-2 gap-3">
  <button
    type="button"
    onClick={() => addTMDbMovie(selectedTmdb)}
    disabled={selectedTmdb.loading || Boolean(selectedTmdb.detailError)}
    className="bg-blood px-3 py-4 text-[10px] tracking-widest hover:bg-white hover:text-black disabled:opacity-40"
  >
    ADD TO DIARY
  </button>

  <button
    type="button"
    onClick={() => addToWatchlist(selectedTmdb)}
    disabled={selectedTmdb.loading || Boolean(selectedTmdb.detailError)}
    className="border border-white/20 px-3 py-4 text-[10px] tracking-widest hover:border-blood hover:text-blood disabled:opacity-40"
  >
    EXCITED FOR
  </button>
</div>
    </div>
  </div>
)}

    </section>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] tracking-widest text-white/50">
        {label}
      </span>
      {children}
    </label>
  );
}

