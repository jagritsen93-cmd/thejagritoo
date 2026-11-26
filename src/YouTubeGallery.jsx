
import { useEffect, useState } from "react";
import { Play, Plus, X, ArrowUpRight } from "lucide-react";

const STORAGE_KEY = "thejagritoo-youtube-videos";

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

export default function YouTubeGallery() {
  const [videos, setVideos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  useEffect(() => {
  const videoId = getVideoId(url);

  if (!videoId) return;

  const controller = new AbortController();

  const timer = setTimeout(async () => {
    try {
      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

      const response = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`,
        { signal: controller.signal }
      );

      if (!response.ok) return;

      const data = await response.json();
      setTitle(data.title || "");
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Could not fetch YouTube title:", error);
      }
    }
  }, 500);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [url]);

  const saveVideos = (updatedVideos) => {
    setVideos(updatedVideos);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVideos));
  };

  const addVideo = (event) => {
    event.preventDefault();

    const videoId = getVideoId(url.trim());

    if (!videoId) {
      alert("Please enter a valid YouTube video link.");
      return;
    }

    const newVideo = {
      id: Date.now(),
      videoId,
      title: title.trim(),
      description: description.trim(),
    };

    saveVideos([newVideo, ...videos]);

    setTitle("");
    setUrl("");
    setDescription("");
    setShowForm(false);
  };

  const deleteVideo = (id) => {
    saveVideos(videos.filter((video) => video.id !== id));

    if (playingVideo?.id === id) {
      setPlayingVideo(null);
    }
  };

  return (
    <section
      id="youtube"
      className="scroll-mt-20 border-t border-white/10 px-6 py-24 md:px-12 md:py-32 lg:px-20"
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs tracking-[0.3em] text-blood">
            03 — MY VIDEO COLLECTION
          </p>

          <h2 className="font-display text-6xl md:text-8xl">
            YOUTUBE<span className="text-blood">.</span>
          </h2>

          <p className="mt-5 max-w-lg text-sm text-white/50">
            Videos, ideas and stories I've brought to life.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 border border-blood bg-blood px-5 py-3 text-xs tracking-widest transition hover:bg-white hover:text-black"
          >
            <Plus size={16} />
            ADD VIDEO
          </button>

          <a
            href="https://www.youtube.com/@JagritSen"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 border border-white/20 px-5 py-3 text-xs tracking-widest transition hover:border-blood"
          >
            MY CHANNEL <ArrowUpRight size={15} />
          </a>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={addVideo}
          className="mb-12 grid gap-4 border border-white/10 bg-[#111111] p-6 md:p-8"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-3xl">ADD A NEW VIDEO</h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-white/50 hover:text-blood"
            >
              <X />
            </button>
          </div>

          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Video title"
            className="border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-blood"
          />

          <input
            required
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="Paste YouTube video link"
            className="border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-blood"
          />

          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short video description (optional)"
            rows={3}
            className="resize-none border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-blood"
          />

          <button
            type="submit"
            className="w-fit bg-blood px-6 py-3 text-xs tracking-widest transition hover:bg-white hover:text-black"
          >
            SAVE VIDEO
          </button>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="border border-dashed border-white/20 py-20 text-center">
          <Play size={30} className="mx-auto mb-5 text-blood" />

          <p className="font-display text-3xl">
            NO VIDEOS YET.
          </p>

          <p className="mt-3 text-sm text-white/40">
            Your video collection will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <div key={video.id} className="group">
              <div className="relative aspect-video overflow-hidden border border-white/10 bg-black">
                {playingVideo?.id === video.id ? (
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    onClick={() => setPlayingVideo(video)}
                    className="absolute inset-0 h-full w-full"
                    aria-label={`Play ${video.title}`}
                  >
                    <img
                      src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                      alt={video.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blood text-white">
                        <Play size={22} fill="currentColor" />
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">
                    {video.title}
                  </h3>

                  {video.description && (
                    <p className="mt-2 text-sm leading-relaxed text-white/40">
                      {video.description}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => deleteVideo(video.id)}
                  className="shrink-0 text-white/30 transition hover:text-blood"
                  aria-label={`Delete ${video.title}`}
                  title="Delete video"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
