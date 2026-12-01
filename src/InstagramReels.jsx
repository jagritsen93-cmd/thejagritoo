
import { useEffect, useState } from "react";

export default function InstagramReels() {
  const [reels, setReels] = useState([]);
  const [showAllReels, setShowAllReels] = useState(false);

  useEffect(() => {
    fetch("/api/content/instagram")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load Reels");
        return res.json();
      })
      .then(setReels)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;

    script.onload = () => {
      window.instgrm?.Embeds?.process();
    };

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    window.instgrm?.Embeds?.process();
  }, [reels]);

  return (
    <section
      id="instagram"
    className="bg-[#0A0A0A] px-6 py-10 text-white md:px-12 lg:px-20">
      <div className="w-full">
        <div className="mb-12"></div>
        <div className="-mx-6 mb-8 h-px bg-white/20 md:-mx-12 lg:-mx-20" />
        <p className="mb-4 text-xs tracking-[0.3em] text-blood">
  07 - JAGRIT'S INSTAGRAM COLLECTION
</p>

        <h2 className="mt-3 font-display text-6xl md:text-8xl">
  INSTAGRAM REELS <span className="text-[#C8102E]">.</span>
</h2>
        <p className="mt-6 max-w-xl text-sm leading-7 text-white/50">
          Reels and posts worth watching twice. A little collection
          of things I found interesting, funny or worth saving.
        </p>

        
{reels.length === 0 ? (
  <div className="mt-12 border border-white/10 p-10 text-center">
    <p className="text-xs tracking-[0.2em] text-white/40">
      NOTHING SAVED YET
    </p>
    <p className="mt-3 text-sm text-white/60">
      Favourite posts will appear here soon.
    </p>
  </div>
) : (
  <>
    <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
      {(showAllReels ? reels : reels.slice(0, 8)).map((reel) => (
        <a
          key={reel.id}
          href={reel.url}
          target="_blank"
          rel="noreferrer"
          className="group overflow-hidden border border-white/10 bg-white/[0.02] transition hover:border-[#C8102E]"
        >
          {reel.thumbnail ? (
            <img
              src={reel.thumbnail}
              alt={reel.title}
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center bg-white/5">
              <span className="text-4xl text-[#C8102E]">◎</span>
            </div>
          )}

          <div className="p-4">
            <h3 className="font-display text-xl uppercase tracking-wide text-white">
              {reel.title}
            </h3>
            <p className="mt-3 text-[10px] tracking-[0.2em] text-white/40 group-hover:text-[#C8102E]">
              WATCH ON INSTAGRAM ↗
            </p>
          </div>
        </a>
      ))}
    </div>

    {reels.length > 8 && (
      <div className="mt-10 flex justify-center">
        <button
          onClick={() => setShowAllReels(!showAllReels)}
          className="border border-white/20 px-8 py-4 text-xs tracking-[0.3em] text-white transition hover:border-[#C8102E] hover:text-[#C8102E]"
        >
          {showAllReels ? "SHOW LESS" : "VIEW ALL"}
        </button>
      </div>
    )}
  </>
)}
      </div>
    </section>
  );
}
