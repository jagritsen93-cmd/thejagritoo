
import { useEffect, useState } from "react";
import { Play } from "lucide-react";

function getYouTubeId(url) {
  if (!url) return null;

  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );

  return match ? match[1] : null;
}

export default function MusicCorner() {
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [musicType, setMusicType] = useState("songs");
  const [playingId, setPlayingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAllMusic, setShowAllMusic] = useState(false);

async function fetchMusic() {
  try {
    const response = await fetch("/api/content/music");

    if (!response.ok) {
      throw new Error("Could not load music.");
    }

    const data = await response.json();

    const fetchDetails = async (items) =>
      Promise.all(
        items.map(async (item) => {
          const videoId = getYouTubeId(item.link);

          if (!videoId) return item;

          try {
            const result = await fetch(
              `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
            );

            if (!result.ok) return item;

            const details = await result.json();

          return {
  ...item,
  title: details.title || item.title,
};
          } catch {
            return item;
          }
        })
      );

    const updatedSongs = await fetchDetails(
      Array.isArray(data.songs) ? data.songs : []
    );

    const updatedAlbums = await fetchDetails(
      Array.isArray(data.albums) ? data.albums : []
    );

    setSongs(updatedSongs);
    setAlbums(updatedAlbums);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  fetchMusic();
}, []);

  const items = musicType === "songs" ? songs : albums;

  const handlePlay = (item, videoId) => {
    if (!videoId) return;

    setPlayingId(item.id);

    if (musicType === "songs") {
      const currentSong = {
  title: item.title,
  videoId,
};

      localStorage.setItem(
        "thejagritoo-currently-listening",
        JSON.stringify(currentSong)
      );

      window.dispatchEvent(
        new CustomEvent("jagritoo-status-update", {
          detail: {
            type: "listening",
            song: currentSong,
          },
        })
      );
    }
  };

  return (
    <section
      id="music"
      className="bg-[#0A0A0A] px-6 py-10 text-white md:px-12 lg:px-20"
    >
      <div className="mb-12">
  <div className="-mx-6 mb-8 h-px bg-white/20 md:-mx-12 lg:-mx-20" />   
        <p className="text-xs tracking-[0.3em] text-[000000]]">
         04 - JAGRIT'S MUSIC COLLECTION
        </p>

        <h2 className="mt-3 font-display text-6xl md:text-8xl">
          MUSIC THAT MAKES ME FEEL ALIVE <span className="text-[#C8102E]">.</span>
        </h2>
      </div>

      <div className="mb-10 flex gap-6 border-b border-white/10">
        <button
          onClick={() => {
            setMusicType("songs");
            setPlayingId(null);
            setShowAllMusic(false);
          }}
          className={`pb-3 text-xs tracking-[0.2em] transition ${
            musicType === "songs"
              ? "border-b-2 border-[#C8102E] text-white"
              : "text-white/40 hover:text-white"
          }`}
        >
          SONGS ({songs.length})
        </button>

        <button
          onClick={() => {
            setMusicType("albums");
            setPlayingId(null);
            setShowAllMusic(false);
          }}
          className={`pb-3 text-xs tracking-[0.2em] transition ${
            musicType === "albums"
              ? "border-b-2 border-[#C8102E] text-white"
              : "text-white/40 hover:text-white"
          }`}
        >
          ALBUMS ({albums.length})
        </button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-white/40">
          Loading music...
        </p>
      ) : error ? (
        <p className="py-12 text-center text-sm text-red-400">
          {error}
        </p>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-sm text-white/40">
          No {musicType} have been added yet.
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
         {(showAllMusic ? items : items.slice(0, 16)).map((item, index) => {
            const videoId = getYouTubeId(item.link);
            const itemId = item.id || `${musicType}-${index}`;
           const cover = videoId
  ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
  : item.cover || "";

            return (
              <div key={itemId} className="min-w-0">
                <div className="relative aspect-square overflow-hidden bg-[#181818]">
                  {playingId === itemId && videoId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1&rel=0`}
                      title={item.title}
                      className="absolute inset-0 h-full w-full"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                  onClick={() => {
  if (musicType === "albums") {
    window.open(item.link, "_blank", "noopener,noreferrer");
  } else {
    handlePlay(item, videoId);
  }
}}
                      disabled={!videoId && musicType !== "albums"}
                      className="group absolute inset-0 h-full w-full disabled:cursor-default"
                      aria-label={`Play ${item.title}`}
                    >
                      {cover ? (
                       <img
  src={cover}
  alt={item.title}
  onError={(e) => {
    if (videoId && !e.currentTarget.dataset.fallback) {
      e.currentTarget.dataset.fallback = "true";
      e.currentTarget.src =
        `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
  }}
  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
/>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/20">
                          MUSIC
                        </div>
                      )}

                      {(videoId || musicType === "albums") && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C8102E]">
                            <Play size={25} fill="white" />
                          </div>
                        </div>
                      )}
                    </button>
                  )}
                </div>

                <h3 className="mt-3 truncate text-center text-xs font-semibold">
                  {item.title}
                </h3>

                {musicType === "albums" && item.year && (
  <p className="mt-1 truncate text-center text-[11px] text-white/40">
    {item.year}
  </p>
)}
              </div>
            );
                        })}

          {items.length > 16 && (
            <button
              type="button"
              onClick={() => setShowAllMusic(!showAllMusic)}
              className="col-span-full mt-6 justify-self-center border-b border-[#C8102E] pb-2 text-xs tracking-widest text-white transition hover:text-[#C8102E]"
            >
              {showAllMusic ? "SHOW LESS" : "VIEW ALL MUSIC"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
