import Admin from "./Admin";
import { useEffect, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import MovieDiary from "./MovieDiary";
import MusicCorner from "./MusicCorner";
import YouTubeGallery from "./YouTubeGallery";
import {
  ArrowDown,
  ArrowUpRight,
  Clock3,
  Film,
  Headphones,
  Menu,
  X,
  Play,
  Sparkles,
  MapPin,
  FilmIcon,
  PhoneCall,
} from "lucide-react";
import {
  FaInstagram,
  FaWhatsapp,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";

import { SiGmail } from "react-icons/si";

const navigation = [
  { name: "ABOUT", href: "#about" },
  { name: "FILMS", href: "#films" },
  { name: "MUSIC", href: "#music" },
  { name: "YOUTUBE", href: "#youtube" },
  { name: "PROJECTS", href: "#projects" },
];

const sections = [
  {
    id: "films",
    number: "01",
    title: "FILM DIARY",
    description: "Movies I've watched, loved and rated.",
    note: "A collection of stories, characters and unforgettable scenes.",
  },
  {
    id: "music",
    number: "02",
    title: "MUSIC CORNER",
    description: "Artists, albums and songs on repeat.",
    note: "The soundtrack to different moments of my life.",
  },
  {
    id: "youtube",
    number: "03",
    title: "YOUTUBE",
    description: "Things I've created and shared.",
    note: "Ideas turned into videos, experiments and stories.",
  },
  {
    id: "projects",
    number: "04",
    title: "MY PROJECTS",
    description: "Things I've built and experimented with.",
    note: "A place for creativity, technology and new ideas.",
  },
];

const personalFacts = [
  "I'm an IT student who enjoys exploring technology and learning new things.",
  "Movies are one of my favorite ways to experience different stories and worlds.",
  "I enjoy video editing and turning creative ideas into something visual.",
  "I'm interested in technology, creativity and experimenting with new ideas.",
  "I enjoy exploring different things rather than sticking to just one interest.",
  "YouTube is one of the places where I get to explore my creative side.",
];
function App() {
  
const [time, setTime] = useState("--:--");
const [date, setDate] = useState("");
const [greeting, setGreeting] = useState("HELLO");
const [randomFact, setRandomFact] = useState(personalFacts[0]);
const [menuOpen, setMenuOpen] = useState(false);
const [currentlyListening, setCurrentlyListening] = useState(() => {
  
  try {
    
    return JSON.parse(
      localStorage.getItem("thejagritoo-currently-listening")
    );
  } catch {
    return null;
  }
});
const [currentlyWatching, setCurrentlyWatching] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("thejagritoo-currently-watching")
    );
  } catch {
    return null;
  }
});




useEffect(() => {
  const handleStatusUpdate = (event) => {
    if (event.detail?.type === "watching") {
  setCurrentlyWatching(event.detail.movie);
}

if (event.detail?.type === "listening") {
  setCurrentlyListening(event.detail.song);
}
  };
  

  window.addEventListener("jagritoo-status-update", handleStatusUpdate);

  return () => {
    window.removeEventListener("jagritoo-status-update", handleStatusUpdate);
  };
}, []);

 
useEffect(() => {
  const updateClock = () => {
    const now = new Date();

    setTime(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now)
    );

    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "numeric",
        hour12: false,
      }).format(now)
    );

    setGreeting(
      hour < 12
        ? "GOOD MORNING"
        : hour < 17
        ? "GOOD AFTERNOON"
        : "GOOD EVENING"
    );

    setDate(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    );
  };

  updateClock();
  const interval = setInterval(updateClock, 1000);

  return () => clearInterval(interval);
}, []);

// Track the entire page scroll
const { scrollY } = useScroll();

const [showSecondPose, setShowSecondPose] = useState(false);

useMotionValueEvent(scrollY, "change", (latest) => {
  setShowSecondPose(latest >= 30);
});

if (window.location.pathname === "/admin") {
  return <Admin />;
}

  return (
    <main className="min-h-screen overflow-hidden bg-ink">

     
{/* NAVIGATION */}
<nav className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-ink/90 px-5 py-5 backdrop-blur-xl md:px-12 lg:px-20">
  <a href="#home" className="font-display text-2xl tracking-wide sm:text-3xl">
    THEJAGRITOO<span className="text-blood"></span>
  </a>

  <div className="hidden items-center gap-8 md:flex">
    {navigation.map((item) => (
      <a
        key={item.name}
        href={item.href}
        className="text-xs tracking-widest text-white/60 transition duration-300 hover:text-blood"
      >
        {item.name}
      </a>
    ))}
  </div>

  <a
    href="#contact"
    className="hidden items-center gap-2 border border-white/30 px-5 py-3 text-xs tracking-widest transition duration-300 hover:border-blood hover:bg-blood md:flex"
  >
    SAY HELLO <ArrowUpRight size={15} />
  </a>

  <button
    className="text-white md:hidden"
    onClick={() => setMenuOpen(!menuOpen)}
    aria-label="Toggle navigation"
  >
    {menuOpen ? <X /> : <Menu />}
  </button>
</nav>

{menuOpen && (
  <div className="fixed inset-x-0 top-[73px] z-50 border-b border-white/10 bg-[#090909] px-6 py-8 shadow-2xl md:hidden">
    <div className="flex flex-col gap-7">
      {navigation.map((item) => (
        <a
          key={item.name}
          href={item.href}
          onClick={() => setMenuOpen(false)}
          className="text-sm tracking-[0.2em] text-white/70 transition hover:text-blood"
        >
          {item.name}
        </a>
      ))}

      <a
        href="#contact"
        onClick={() => setMenuOpen(false)}
        className="mt-2 border border-blood px-5 py-4 text-center text-xs tracking-widest transition hover:bg-blood"
      >
        SAY HELLO <ArrowUpRight size={15} className="inline" />
      </a>
    </div>
  </div>
)}

      {/* HERO */}
      
<section
  id="home"
  className="relative flex min-h-[90vh] flex-col justify-center overflow-hidden bg-[#0A0A0A] px-6 pb-24 pt-12 md:px-12 lg:px-20"
>
  {/* FIRST IMAGE */}


{/* SECOND IMAGE */}
{/* MATCH CUT HERO IMAGE */}
{!showSecondPose ? (
  <img
    src="/HERO.png"
    alt="First pose"
className="pointer-events-none absolute bottom-[18%] left-1/2 z-0 h-[42%] w-auto max-w-[85%] -translate-x-1/2 object-contain object-bottom md:bottom-[10%] md:z-20 md:h-[68%] md:max-w-[70%]"  />
) : (
  <img
    src="/HERO2.png"
    alt="Second pose"
className="pointer-events-none absolute bottom-[18%] left-1/2 z-0 h-[42%] w-auto max-w-[85%] -translate-x-1/2 object-contain object-bottom md:bottom-[10%] md:left-[48%] md:z-20 md:h-[75%] md:max-w-[72%]" />)}
  {/* Small intro */}
  <motion.div
    className="relative z-10"
  >
    <div className="mb-8 flex flex-wrap items-center gap-4">
      <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
      <span className="text-[10px] tracking-[0.25em] text-white/100">
        THE PARADISE OF JAGRIT SEN
      </span>
      <span className="text-[10px] tracking-widest text-white/70">
        — SINCE 2007
      </span>
    </div>

    {/* Main title */}
    <div className="relative z-10">
      <p className="mb-2 text-xs tracking-[0.4em] text-white/60">
        A CREATIVE MIND. MANY INTERESTS.
      </p>

 <h1 className="relative font-display text-[16vw] leading-[0.85] tracking-tight text-white md:-top-5 md:text-[19vw]">
  <span className="block text-left pl-[2vw] text-[13vw] md:relative md:-top-13 md:pl-0 md:text-center md:text-[14vw]">
  THE
</span>
  JAGRITOO<span className="text-[#C8102E]">.</span>
</h1>
    </div>

    {/* Description */}
   
<motion.div
  initial={false}
  animate={{
    opacity: showSecondPose ? 1 : 0,
    visibility: showSecondPose ? "visible" : "hidden",
  }}
  transition={{ duration: 0 }}
  className="relative z-20 mt-12 flex flex-col justify-between gap-8 md:flex-row md:items-end"
>
  <div className="max-w-lg">
    <p className="mb-4 text-xs tracking-[0.3em] text-[#C8102E]">
      INTRODUCING JAGRIT SEN
    </p>

    <p className="text-lg leading-relaxed text-white/75 md:text-xl">
      An IT student exploring the worlds of
      <span className="text-white"> movies, technology, music </span>
      and creative storytelling.
    </p>
  </div>

  <a
    href="#about"
    className="group flex w-fit items-center gap-4 border-b border-white/40 pb-3 text-xs tracking-widest transition hover:border-[#C8102E]"
  >
    DISCOVER MY WORLD
    <ArrowDown
      size={16}
      className="text-[#C8102E] transition-transform group-hover:translate-y-1"
    />
  </a>
</motion.div>
  </motion.div>

  {/* Bottom details */}
<div className="relative z-30 mt-auto flex items-end justify-between gap-4 border-t border-white/20 bg-[#0A0A0A]/90 pt-5 md:mt-20">    <div>
      <p className="mb-2 text-[10px] tracking-[0.25em] text-white/40">
        BASED IN
      </p>
      <p className="text-xs tracking-widest text-white">
        POKHARA, NEPAL
      </p>
    </div>

    <div className="text-right">
      <p className="mb-2 text-[10px] tracking-[0.25em] text-white/40">
        LOCAL TIME
      </p>
      <div className="flex items-center gap-2">
        <Clock3 size={14} className="text-[#C8102E]" />
        <span className="font-display text-2xl text-white">{time}</span>
      </div>
      <p className="mt-1 text-[10px] text-white/40">{date}</p>
    </div>
  </div>
</section>

        

{/* LIFE DASHBOARD */}
<section className="relative overflow-hidden border-y border-white/10 bg-[#090909] px-6 py-16 md:px-12 md:py-20 lg:px-20">
  <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-blood/10 blur-[120px]" />

  <div className="relative grid gap-12 md:grid-cols-[1fr_1fr] md:items-center">

    {/* GREETING */}
    <div>
      <p className="mb-5 flex items-center gap-2 text-xs tracking-[0.3em] text-blood">
        <FilmIcon size={15} />
        WRITTEN AND DIRECTED BY JAGRIT SEN
      </p>

      <h2 className="font-display text-5xl leading-tight md:text-7xl">
        {greeting}<span className="text-blood">.</span>
      </h2>

      <p className="mt-5 text-sm text-white/50">
        Another day to explore, create and discover something new.
      </p>

      <div className="mt-8 flex items-center gap-3 text-sm text-white/60">
        <MapPin size={16} className="text-blood" />
        POKHARA, NEPAL
      </div>

      <p className="mt-2 text-sm text-white/40">
        {date}
      </p>
    </div>

    {/* RANDOM FACT */}
    <div className="border border-white/10 bg-[#111111] p-7 md:p-9">
      <div className="mb-8 flex items-center justify-between">
        <p className="text-xs tracking-[0.25em] text-white/40">
          A RANDOM FACT ABOUT ME
        </p>
        <Sparkles size={18} className="text-blood" />
      </div>

      <motion.p
        key={randomFact}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-24 font-editorial text-2xl italic leading-relaxed text-white/85 md:text-3xl"
      >
        "{randomFact}"
      </motion.p>

      <button
        type="button"
        onClick={() => {
          const availableFacts = personalFacts.filter(
            (fact) => fact !== randomFact
          );
          const nextFact =
            availableFacts[
              Math.floor(Math.random() * availableFacts.length)
            ];
          setRandomFact(nextFact);
        }}
        className="mt-8 flex items-center gap-3 border-b border-blood pb-2 text-xs tracking-[0.2em] text-white transition hover:text-blood"
      >
        SURPRISE ME
        <ArrowUpRight size={15} />
      </button>
    </div>

  </div>
</section>


      {/* PERSONAL STATUS */}
      <section className="border-y border-white/10 bg-[#111111] px-6 py-12 md:px-12 lg:px-20">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs tracking-[0.3em] text-white/50">
              A LITTLE BIT ABOUT MY CURRENT WORLD
            </p>
            <h2 className="font-display text-3xl md:text-4xl">
              CURRENTLY INTO<span className="text-blood">.</span>
            </h2>
          </div>
          <span className="text-xs tracking-widest text-blood">
            LIVE PERSONAL STATUS
          </span>
        </div>

        <div className="grid gap-10 md:grid-cols-3">
         <StatusCard
  icon={<Film size={21} />}
  label="CURRENTLY WATCHING"
  value={currentlyWatching?.title || "Not watching anything"}
  detail={
    currentlyWatching?.year
      ? `Released in ${currentlyWatching.year}`
      : "My latest movie obsession"
  }
/>

        <StatusCard
  icon={<Headphones size={21} />}
  label="CURRENTLY LISTENING"
  value={currentlyListening?.title || "Nothing playing"}
  detail={currentlyListening?.artist || "What's playing on repeat"}
/>

          <StatusCard
            icon={<Play size={21} />}
            label="CURRENTLY CREATING"
            value="YouTube & projects"
            detail="Making ideas come alive"
          />
        </div>
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="scroll-mt-20 bg-paper px-6 py-24 text-ink md:px-12 md:py-32 lg:px-20"
      >
        <p className="mb-5 text-xs tracking-[0.3em] text-blood">
          01 — A LITTLE INTRODUCTION
        </p>

        <h2 className="max-w-5xl font-display text-6xl leading-[0.95] md:text-8xl">
          NOT JUST A PORTFOLIO.
          <br />
          <span className="font-editorial text-5xl italic md:text-7xl">
            A little bit of me.
          </span>
        </h2>

        <div className="mt-16 grid gap-12 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div className="min-w-0 w-full">
<p className="max-w-2xl break-words text-lg leading-relaxed text-white/100 md:text-xl">
  I'm Jagrit — an IT student, a movie enthusiast and a creative
  mind who loves exploring how things work and discovering
  new ways to bring ideas to life.
</p>

<p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/100 md:text-xl">
  From technology and filmmaking to music, storytelling and
  random experiments, I don't like staying in just one lane.
  I'm here to learn, create and make something meaningful
  along the way.
</p>
<div className="mt-8 flex flex-wrap gap-3">
  {["TECHNOLOGY", "MOVIES", "MUSIC", "VIDEO EDITING", "STORYTELLING"].map((interest) => (
    <span
      key={interest}
className="rounded-sm border border-black/25 bg-black/5 px-4 py-3 text-[10px] tracking-[0.2em] text-white/100 transition hover:border-blood hover:bg-black/10"    >
      {interest}
    </span>
  ))}

  <a
 href="/JagritSen_CV.pdf"
download="JagritSen_CV.pdf"
className="mt-8 ml-20 inline-flex items-center gap-5 bg-blood px-20 py-9 text-xl tracking-widest text-white transition hover:bg-[#a00c24] hover:text-black">  DOWNLOAD MY CV
  <ArrowUpRight size={16} />
</a>
</div>
            <a
              href="#projects"
className="mt-8 mx-32 flex w-fit items-center justify-center gap-5 border-b border-white/30 pb-5 text-2xl tracking-widest transition hover:border-blood hover:text-blood">              EXPLORE WHAT I DO <ArrowUpRight size={15} />
            </a>
          </div>

{/* PROFILE PHOTO */}
<div className="relative mx-auto w-full max-w-sm translate-y-0 md:-translate-y-70">
      <a href="mailto:jagritsen93@gmail.com" className="block">
    <div className="relative aspect-[4/5] w-full overflow-hidden border border-blood">
      <img
        src="/profile.jpeg"
        alt="Jagrit Sen"
        className="h-full w-full object-cover object-center"
      />
    </div>

  <h3 className="mt-5 text-center font-display text-4xl tracking-wider text-white">
    JAGRIT SEN<span className="text-blood"></span>
  </h3>
  </a>




            <p className="mt-4 text-right text-[10px] tracking-[0.25em] text-black/40">
              THE PERSON BEHIND THE WEBSITE
            </p>
          </div>
        </div>
      </section>

      {/* EXPLORE */}
      <section className="px-6 py-24 md:px-12 md:py-32 lg:px-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-4 text-xs tracking-[0.3em] text-blood">
              02 — THE INTERESTS
            </p>
            <h2 className="font-display text-6xl md:text-8xl">
              MY LITTLE UNIVERSE<span className="text-blood">.</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-white/40">
            Different interests, different stories. All in one place.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <FeatureCard key={section.id} {...section} />
          ))}
        </div>
      </section>


{/* CONTENT SECTIONS */}
{sections.map((section) =>
  section.id === "films" ? (
    <MovieDiary key="films" />
  ) : section.id === "music" ? (
    <MusicCorner key="music" />
  ) : section.id === "youtube" ? (
    <YouTubeGallery key="youtube" />
  ) : section.id === "projects" ? (
    <section
      key="projects"
      id="projects"
      className="scroll-mt-20 border-t border-white/10 bg-[#090909] px-6 py-24 md:px-12 md:py-32 lg:px-20"
    >
      <div className="mx-auto max-w-4xl text-center">
        <p className="mb-5 text-xs tracking-[0.4em] text-blood">
          04 — CLASSIFIED INFORMATION
        </p>

        <h2 className="font-display text-6xl md:text-8xl">
          TOP SECRET<span className="text-blood">.</span>
        </h2>

        <p className="mt-5 text-sm tracking-widest text-white/40">
          SOME THINGS ARE BETTER LEFT UNEXPLAINED.
        </p>

        <div className="mt-16 border border-white/10 bg-[#111111] p-8 md:p-14">
          <p className="text-5xl">🕵️</p>

          <h3 className="mt-6 font-display text-3xl md:text-5xl">
            PROJECTS ARE CLASSIFIED.
          </h3>

          <p className="mt-4 text-sm text-white/40">
            The government knows. I don't.
          </p>

          <details className="mt-10">
            <summary className="mx-auto w-fit cursor-pointer border border-blood px-8 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-blood">
              CLASSIFIED — DO NOT OPEN
            </summary>

            <div className="mt-10 border-t border-white/10 pt-8">
              <p className="text-xs tracking-[0.3em] text-blood">
                ACCESS GRANTED. BIG MISTAKE.
              </p>

              <h3 className="mt-5 font-display text-4xl">
                YOU FOUND NOTHING.
              </h3>

              <p className="mt-4 text-white/50">
                There are no projects here. Just ambition, unfinished ideas
                and 69 open browser tabs.
              </p>

              <p className="mt-8 text-3xl">
                🤡
              </p>

              <p className="mt-4 text-xs tracking-widest text-white/30">
                PLEASE FORGET WHAT YOU SAW.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>
  ) : null
)}

      {/* CONTACT */}
<section
  id="contact"
  className="scroll-mt-20 border-t border-white/10 bg-[#111111] px-6 py-24 md:px-12 md:py-32 lg:px-20"
>
  <p className="mb-5 text-xs tracking-[0.3em] text-blood">
    06 — THE INTERNET IS A SMALL PLACE
  </p>

  <h2 className="font-display text-7xl leading-none md:text-9xl">
    LET'S TALK<span className="text-blood">.</span>
  </h2>

  <p className="mt-8 max-w-lg text-white/50">
    Have an interesting idea, want to collaborate, or just want to say hello?
    Find me on these platforms.
  </p>

  <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

    <a href="https://www.instagram.com/the.thakuri/"
      target="_blank" rel="noreferrer"
      className="border border-white/10 p-6 transition hover:border-blood">
      <p className="text-xs tracking-widest text-blood">01</p>
      <FaInstagram size={30} className="mt-5 text-blood" />
      <h3 className="mt-4 font-display text-3xl">INSTAGRAM ↗</h3>
      <p className="mt-2 text-sm text-white/40">@the.thakuri</p>
    </a>

    <a href="https://wa.me/9779846060183"
      target="_blank" rel="noreferrer"
      className="border border-white/10 p-6 transition hover:border-blood">
      <p className="text-xs tracking-widest text-blood">02</p>
          <FaWhatsapp size={30} className="mt-5 text-blood" />

      <h3 className="mt-4 font-display text-3xl">WHATSAPP ↗</h3>
      <p className="mt-2 text-sm text-white/40">Let's talk!</p>
    </a>

    <a href="https://www.linkedin.com/in/jagrit-sen-thakuri-ab9459408/"
      target="_blank" rel="noreferrer"
      className="border border-white/10 p-6 transition hover:border-blood">
      <p className="text-xs tracking-widest text-blood">03</p>
        <FaLinkedin size={30} className="mt-5 text-blood" />

      <h3 className="mt-4 font-display text-3xl">LINKEDIN ↗</h3>
      <p className="mt-2 text-sm text-white/40">Let's Connect</p>
    </a>

    <a href="https://www.youtube.com/@JagritSen"
      target="_blank" rel="noreferrer"
      className="border border-white/10 p-6 transition hover:border-blood">
      <p className="text-xs tracking-widest text-blood">04</p>
      <FaYoutube size={30} className="mt-5 text-blood" />
      <h3 className="mt-4 font-display text-3xl">YOUTUBE ↗</h3>
      <p className="mt-2 text-sm text-white/40">@JagritSen</p>
    </a>

    <a href="mailto:jagritsen93@gmail.com"
      className="border border-white/10 p-6 transition hover:border-blood">
      <p className="text-xs tracking-widest text-blood">05</p>
      <SiGmail size={30} className="mt-5 text-blood" /> 
      <h3 className="mt-4 font-display text-3xl">EMAIL ↗</h3>
      <p className="mt-2 text-sm text-white/40">jagritsen93@gmail.com</p>
    </a>

    <a
  href="tel:+9779846052336"
  className="border border-white/10 p-6 transition hover:border-blood"
>
  <p className="text-xs tracking-widest text-blood">06</p>
  <PhoneCall size={30} className="mt-5 text-blood" />
  <h3 className="mt-4 font-display text-3xl">CALL ME ↗</h3>
  <p className="mt-2 text-sm text-white/40">9846052336</p>
</a>

  </div>
</section>
      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-10 md:px-12 lg:px-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <a href="#home" className="font-display text-3xl">
            THEJAGRITOO<span className="text-blood"></span>
          </a>

          <p className="text-xs tracking-widest text-white/40">
            MADE WITH CURIOSITY AND A LITTLE BIT OF CHAOS.
          </p>

          <a
            href="#home"
            className="flex items-center gap-2 text-xs tracking-widest transition hover:text-blood"
          >
            BACK TO TOP <ArrowUpRight size={15} />
          </a>
        </div>
        <p className="mt-8 text-[10px] text-white/25">
          © {new Date().getFullYear()} THEJAGRITOO. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </main>
  );
}

function StatusCard({ icon, label, value, detail }) {
  return (
    <div className="group border-l border-white/20 pl-5 transition duration-300 hover:border-blood">
      <div className="mb-5 text-blood transition-transform duration-300 group-hover:translate-x-1">
        {icon}
      </div>
      <p className="mb-2 text-[10px] tracking-[0.2em] text-white/40">
        {label}
      </p>
      <p className="text-lg text-white">{value}</p>
      <p className="mt-2 text-xs text-white/30">{detail}</p>
    </div>
  );
}


function FeatureCard({ number, title, description, id }) {
  return (
    <motion.a
      href={`#${id}`}
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden border border-white/10 bg-[#111111] p-8 transition-colors duration-300 hover:border-blood md:p-12"
    >
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-blood/0 blur-3xl transition duration-500 group-hover:bg-blood/15" />

      <div className="relative mb-12 flex items-center justify-between">
        <span className="text-xs tracking-widest text-white/40">{number}</span>
        <ArrowUpRight className="text-white/40 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blood" />
      </div>

      <h3 className="relative font-display text-5xl transition duration-300 group-hover:text-blood md:text-6xl">
        {title}
      </h3>
      <p className="relative mt-3 text-sm text-white/50">{description}</p>
      <div className="relative mt-8 h-px w-10 bg-blood transition-all duration-300 group-hover:w-20" />
    </motion.a>
  );
}


export default App;
