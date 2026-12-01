import { useEffect, useState } from "react";
import { Play } from "lucide-react";

export default function YouTubeGallery() {
const [videos, setVideos] = useState([]);
const [playingVideo, setPlayingVideo] = useState(null);
const [loading, setLoading] = useState(true);
const [showAllVideos, setShowAllVideos] = useState(false);
useEffect(() => {
  const fetchVideos = async () => {
    try {
      const response = await fetch("/api/content/videos");

      if (!response.ok) {
        throw new Error("Could not load videos");
      }

      const data = await response.json();
      setVideos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("YouTube gallery error:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchVideos();
}, []);

  return (
    <section
      id="youtube"
      className="scroll-mt-20 border-t border-white/10 px-6 py-10 md:px-12 md:py-12 lg:px-20"
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs tracking-[0.3em] text-blood">
            05 — VIDEOS WORTH WATCHING
          </p>

          <h2 className="font-display text-6xl md:text-8xl">
                        Not my own, but worth watching.
<span className="text-blood">.</span>
          </h2>
        </div>

      </div>

      {loading ? (
  <p className="py-20 text-center text-white/40">
    LOADING VIDEOS...
  </p>
) : videos.length === 0 ? (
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
       <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
  {(showAllVideos ? videos : videos.slice(0, 12)).map((video) => (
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
              </div>
            </div>
                   ))}

          {videos.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllVideos(!showAllVideos)}
              className="col-span-full mx-auto mt-6 border-b border-blood pb-2 text-xs tracking-widest text-white transition hover:text-blood"
            >
              {showAllVideos ? "SHOW LESS" : "VIEW ALL VIDEOS"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
