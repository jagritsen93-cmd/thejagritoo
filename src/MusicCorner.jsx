
import { useEffect, useState } from "react";
import { Play } from "lucide-react";

export default function MusicCorner() {
  const [songs, setSongs] = useState([
    {
      videoId: "jx3vD6yWyAE",
      title: "Loading...",
      artist: "",
    },
     {
    videoId: "RWvegM7ILDU",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "gLJFsPzPV1M",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "-fapo-nHzxw",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "dZM5gZwXw4U",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "yr1-AxyzIGE",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "xSU1-_gocNg",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "Vkyx5CUJvj4",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "CShcX8SiGVc",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "4Jhs6HZHj7Q",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "QLCTgvDTeSk",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "8HRLn62jWr8",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "52F9tnKSw4A",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "2ZedAROncPM",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "5lKv7kdzBZs",
    title: "Loading...",
    artist: "",
  },
  {
    videoId: "mUisIKGTkVw",
    title: "Loading...",
    artist: "",
  },
  {videoId: "LXR2Y8TtY4E",
    title: "Loading...",
    artist: "",},
{videoId: "A7fexwQvWRc",
    title: "Loading...",
    artist: "",},
  ]);

  const [playingId, setPlayingId] = useState(null);

  useEffect(() => {
    async function fetchSongDetails() {
      const updatedSongs = await Promise.all(
        songs.map(async (song) => {
          try {
            const response = await fetch(
              `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${song.videoId}&format=json`
            );

            if (!response.ok) throw new Error("Could not fetch song");

            const data = await response.json();

            return {
              ...song,
              title: data.title,
              artist: data.author_name,
            };
          } catch {
            return {
              ...song,
              title: "YouTube Track",
              artist: "YouTube",
            };
          }
        })
      );

      setSongs(updatedSongs);
    }

    fetchSongDetails();
  }, []);

  return (
    <section
      id="music"
      className="bg-[#0A0A0A] px-6 py-20 text-white md:px-12 lg:px-20"
    >
      <div className="mb-12">
        <p className="text-xs tracking-[0.3em] text-[#C8102E]">
          THE SOUNDTRACK
        </p>

        <h2 className="mt-3 font-display text-6xl md:text-8xl">
          MUSIC<span className="text-[#C8102E]">.</span>
        </h2>

        <p className="mt-3 text-white/50">
          A little collection of sounds I love.
        </p>
      </div>

<div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {songs.map((song) => (
          <div key={song.videoId} className="min-w-0">
            <div className="relative aspect-square overflow-hidden bg-[#181818]">
              {playingId === song.videoId ? (
                <iframe
                  key={song.videoId}
                  src={`https://www.youtube.com/embed/${song.videoId}?autoplay=1&controls=1&rel=0`}
                  title={song.title}
                  className="absolute inset-0 h-full w-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  onClick={() => {
  setPlayingId(song.videoId);

  const currentSong = {
    title: song.title,
    artist: song.artist,
    videoId: song.videoId,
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
}}
                  className="group absolute inset-0 h-full w-full"
                  aria-label={`Play ${song.title}`}
                >
                  <img
                    src={`https://img.youtube.com/vi/${song.videoId}/maxresdefault.jpg`}
                    alt={song.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C8102E]">
                      <Play size={25} fill="white" />
                    </div>
                  </div>
                </button>
              )}
            </div>

            <h3 className="mt-3 text-center text-xs font-semibold">
              {song.title}
            </h3>

          </div>
        ))}
      </div>
    </section>
  );
}
