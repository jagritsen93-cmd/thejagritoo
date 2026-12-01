import Admin from "./Admin";
import { useEffect, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import MovieDiary from "./MovieDiary";
import MusicCorner from "./MusicCorner";
import YouTubeGallery from "./YouTubeGallery";
import InstagramReels from "./InstagramReels";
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
  FaGithub,
} from "react-icons/fa";

import { SiGmail } from "react-icons/si";

const navigation = [
  { name: "ABOUT", href: "#about" },
  { name: "FILMS", href: "#films" },
  { name: "MUSIC", href: "#music" },
  { name: "YOUTUBE", href: "#youtube" },
  {name: "INSTAGRAM", href: "#instagram" },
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
    note: "Music I Love.",
  },
  {
    id: "youtube",
    number: "03",
    title: "YOUTUBE",
    description: "Things that are interesting.",
    note: "Some Useful Content.",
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
 "I'm a huge movie lover who enjoys the magic of cinema, especially first-day, first-show experiences.",
"Thalapathy Vijay is my favourite actor, and I'd never miss a chance to watch him on the big screen.",
"I love strong coffee and can enjoy a good cup anytime.",
"Rom-coms have a special place in my movie collection.",
"I'm not very picky about food. I'll probably enjoy almost anything.",
"I prefer sitting in the middle row when watching movies in a cinema.",
"I love the energy of a packed theatre, especially when the audience goes crazy during big scenes.",
"People using their phones or flashlights during a movie can ruin the whole cinema experience for me.",
"I enjoy watching trailers because they build excitement without revealing the entire story.",
"Unexpected plot twists are one of my favourite parts of watching movies.",
"I don't spend too much time analysing movies. I prefer to sit back and enjoy the experience.",
"After watching a movie, I usually enjoy checking out reviews and reactions.",
"ANIMAL is one of those movies I can watch again and again, especially for its characters and story.",
"I enjoy intense thrillers, gangster dramas and stories with powerful characters.",
"I dream of directing films and exploring acting someday.",
"If I ever act in a movie, I'd love to play a fearless cop with a tragic past.",
"I'd love to create an international film with my own unique cinematic style.",
"My dream is to build my own production company called MADHU ENTERTAINMENTS.",
"I'd rather create a worldwide box-office hit than simply chase awards.",
"One of my biggest dreams is to open my own cinema hall.",
"I imagine my cinema combining modern luxury with the nostalgia of old-school theatres.",
"I'd love to experience a movie premiere in Hyderabad.",
"I'd happily ask Thalapathy Vijay for a photo and probably ask him about LEO 2."
];

function App() {
  
const [time, setTime] = useState("--:--");
const [date, setDate] = useState("");
const [greeting, setGreeting] = useState("HELLO");
const [randomFact, setRandomFact] = useState(personalFacts[0]);
const [menuOpen, setMenuOpen] = useState(false);
const [currentlyListening, setCurrentlyListening] = useState(null);
const [projects, setProjects] = useState([]);
useEffect(() => {
  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/content/projects");

      if (!response.ok) {
        throw new Error("Failed to fetch projects");
      }

      setProjects(await response.json());
    } catch (error) {
      console.error("Projects loading error:", error);
    }
  };

  fetchProjects();
}, []);

const [currentlyWatching, setCurrentlyWatching] = useState(null);

const [currentlyCreating, setCurrentlyCreating] = useState({
  title: "YouTube & projects",
  detail: "Making ideas come alive",
});


useEffect(() => {
  const fetchStatus = async () => {
    try {
      const response = await fetch("/api/content/status");

      if (!response.ok) {
        throw new Error("Failed to fetch status");
      }

      const data = await response.json();

      setCurrentlyWatching(data.currentlyWatching);
      setCurrentlyListening(data.currentlyListening);
      setCurrentlyCreating(data.currentlyCreating);
    } catch (error) {
      console.error("Status loading error:", error);
    }
  };

  fetchStatus();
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
<main className="min-h-screen overflow-x-clip bg-ink">
     
{/* NAVIGATION */}
<nav className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-ink/90 px-5 py-5 backdrop-blur-xl md:px-12 lg:px-20">
  <a href="#home" className="font-display text-2xl tracking-wide sm:text-3xl">
    JAGRITSEN<span className="text-blood"></span>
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


{/* MOBILE GREETING */}
<section className="md:hidden bg-[#090909] px-6 pt-0 pb-10">
  <div className="mt-2 pt-0 border-white/10 pt-7">
    <p className="text-[10px] tracking-[0.25em] text-[#C8102E]">
      A RANDOM FACT ABOUT ME
    </p>

    <motion.p
      key={randomFact}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-5 font-editorial text-xl italic leading-relaxed text-white/85"
    >
      "{randomFact}"
    </motion.p>

    <button
      type="button"
      onClick={() => {
        const availableFacts = personalFacts.filter(
          (fact) => fact !== randomFact
        );
        setRandomFact(
          availableFacts[
            Math.floor(Math.random() * availableFacts.length)
          ]
        );
      }}
      className="mt-7 mx-auto flex w-fit min-h-11 items-center gap-3 border border-[#C8102E]/70 px-4 py-3 text-[11px] tracking-[0.2em] text-white transition-colors active:bg-[#C8102E]/15"
    >
      SURPRISE ME
      <ArrowUpRight size={15} className="text-[#C8102E]" />
    </button>
  </div>
</section>


      {/* HERO */}
      
<section
  id="home"
  className="hidden md:flex relative z-0 flex-col justify-center overflow-hidden bg-[#0A0A0A] px-6 pb-16 pt-10 md:min-h-[90vh] md:px-12 md:pb-24 md:pt-12 lg:px-20"
>
   {/* HERO IMAGES (desktop only) */}
  {!showSecondPose ? (
    <img
      src="/HERO.webp"
      alt="First pose"
      loading="lazy"
      className="pointer-events-none absolute bottom-[10%] left-1/2 z-20 hidden h-[68%] w-auto max-w-[70%] -translate-x-1/2 object-contain object-bottom md:block"
    />
  ) : (
    <img
      src="/HERO2.webp"
      alt="Second pose"
      loading="lazy"
      className="pointer-events-none absolute bottom-[10%] left-1/2 z-20 hidden h-[68%] w-auto max-w-[70%] -translate-x-1/2 object-contain object-bottom md:block"
    />
  )}

  {/* BLUR TRANSITION — HERO IMAGES */}
  <motion.img
    src="/HERO.webp"
    alt=""
    loading="lazy"
    initial={false}
    animate={{
      opacity: showSecondPose ? 0 : 1,
      filter: showSecondPose ? "blur(8px)" : "blur(0px)",
      scale: showSecondPose ? 1.04 : 1,
    }}
    transition={{ duration: 0.11, ease: "linear" }}
    className="pointer-events-none absolute bottom-[10%] left-1/2 z-20 hidden h-[68%] w-auto max-w-[70%] -translate-x-1/2 object-contain object-bottom md:block"
  />

  <motion.img
    src="/HERO2.webp"
    alt=""
    loading="lazy"
    initial={false}
    animate={{
      opacity: showSecondPose ? 1 : 0,
      filter: showSecondPose ? "blur(0px)" : "blur(8px)",
      scale: showSecondPose ? 1 : 1.04,
    }}
    transition={{ duration: 0.11, ease: "linear" }}
    className="pointer-events-none absolute bottom-[10%] left-1/2 z-20 hidden h-[68%] w-auto max-w-[70%] -translate-x-1/2 object-contain object-bottom md:block"
  />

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
        A CREATIVE MIND WITH MANY INTERESTS.
      </p>

<h1 className="max-md:sr-only font-display text-[16vw] leading-[0.85] tracking-tight text-white md:relative md:-top-5 md:text-[19vw]">
  <span className="block text-left pl-[2vw] text-[13vw] md:relative md:-top-13 md:pl-0 md:text-center md:text-[14vw]">
  THE
</span>
  JAGRITSEN<span className="text-[#C8102E]"></span>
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
  className="relative z-20 mt-8 flex flex-col justify-between gap-8 max-md:visible! max-md:opacity-100! md:mt-12 md:flex-row md:items-end"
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
      size={0}
      className="text-[#C8102E] transition-transform group-hover:translate-y-1"
    />
  </a>
</motion.div>
  </motion.div>

    

  {/* Bottom details */}
<div className="relative z-30 mt-auto flex flex-col gap-5 border-t border-white/20 bg-[#0A0A0A]/90 pt-5 sm:flex-row sm:items-end sm:justify-between md:mt-20">
<div>
      <p className="mb-2 text-[10px] tracking-[0.25em] text-white/40">
        Aristotle Says
      </p>
      <p className="text-xs tracking-widest text-white">
        "There is a foolish corner in the brain of the wisest man."
      </p>
    </div>

        <div className="sm:text-right">
      <p className="mb-2 text-[10px] tracking-[0.25em] text-white/40">
        LOCAL TIME
      </p>
      <div className="flex items-center justify-end gap-2">
        <Clock3 size={14} className="text-[#C8102E]" />
        <span className="font-display text-2xl text-white">{time}</span>
      </div>
      <p className="mt-1 text-[10px] text-white/40">{date}</p>
    </div>
  </div>
</section>


        

{/* LIFE DASHBOARD */}
<section className="hidden md:block relative z-10 -mt-8 overflow-hidden rounded-t-[30px] border-y border-white/10 bg-[#090909] px-6 py-16 shadow-[0_-20px_50px_rgba(0,0,0,0.6)] md:-mt-10 md:rounded-t-[50px] md:px-12 md:py-20 lg:px-20">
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
            value={currentlyCreating?.title || "YouTube & projects"}
            detail={currentlyCreating?.detail || "Making ideas come alive"}
          />
        </div>
      </section>

      {/* ABOUT */}
      <section
  id="about"
className="relative z-10 -mt-8 scroll-mt-20 rounded-t-[30px] bg-paper px-6 py-24 text-ink shadow-[0_-20px_50px_rgba(0,0,0,0.5)] md:-mt-10 md:rounded-t-[50px] md:px-12 md:pt-32 md:pb-16 lg:px-20"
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
<div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
  {["TECHNOLOGY", "MOVIES", "MUSIC"].map((interest) => (
    <span
      key={interest}
      className="rounded-sm border border-black/25 bg-black/5 px-4 py-3 text-[10px] tracking-[0.2em] text-white/100 transition hover:border-blood hover:bg-black/10"
    >
      {interest}
    </span>
  ))}
</div>

<div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3 md:justify-start md:gap-4">
  <a
    href="/JagritSen_CV.pdf"
    download="JagritSen_CV.pdf"
    className="inline-flex items-center justify-center gap-2 bg-blood px-5 py-4 text-xs tracking-widest text-white transition hover:bg-[#a00c24] hover:text-black sm:px-8 sm:text-sm md:px-10 md:py-5 md:text-base"
  >
    DOWNLOAD MY CV
    <ArrowUpRight size={16} />
  </a>

  <a
    href="#projects"
    className="inline-flex items-center justify-center gap-2 bg-blood px-5 py-4 text-xs tracking-widest text-white transition hover:bg-[#a00c24] hover:text-black sm:px-8 sm:text-sm md:px-10 md:py-5 md:text-base"
  >
    EXPLORE WHAT I DO
      <ArrowUpRight size={16} />
  </a>
</div>
          </div>

{/* PROFILE PHOTO */}
<div className="relative mx-auto w-full max-w-sm translate-y-0 md:-mb-80 md:-translate-y-80">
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
          </div>
        </div>
      </section>

      {/* EXPLORE */}
      <div className="mb-6 h-px w-full bg-white/20" />
<section className="px-4 pt-0 pb-4 sm:px-6 md:px-12 md:pt-0 md:pb-6 lg:px-20">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-4 text-xs tracking-[0.3em] text-blood">
              02 — THE INTERESTS
            </p>
            <h2 className="font-display text-5xl leading-none tracking-tight sm:text-6xl md:text-8xl">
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
      className="scroll-mt-20 border-t border-white/10 px-6 py-10 md:px-12 md:py-12 lg:px-20"
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs tracking-[0.3em] text-blood">
            06 — THINGS I'VE BUILT
          </p>

          <h2 className="font-display text-6xl md:text-8xl">
            PROJECTS<span className="text-blood">.</span>
          </h2>

          <p className="mt-5 max-w-lg text-sm text-white/50">
            Things I've built and experimented with.
          </p>
        </div>
      </div>

            {projects.length === 0 && (
        <p className="text-sm text-white/40">
          New projects are on the way. Check back soon.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <div
            key={project.id}
            className="border border-white/10 bg-[#111111] p-6 transition hover:border-blood"
          >
                        {project.thumbnail && (
              <img
                src={project.thumbnail}
                alt={project.title}
                loading="lazy"
                className="-mx-6 -mt-6 mb-5 aspect-video w-[calc(100%+3rem)] max-w-none object-cover"
              />
            )}
           
            <h3 className="font-display text-3xl">{project.title}</h3>

            <p className="mt-3 text-sm leading-relaxed text-white/50">
              {project.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-white/15 px-3 py-1 text-[10px] tracking-widest text-white/60"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex gap-5 text-xs tracking-widest">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 transition hover:text-blood"
                >
                  LIVE <ArrowUpRight size={14} />
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 transition hover:text-blood"
                >
                  <FaGithub size={14} /> CODE
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  ) 
: null
)}

<InstagramReels />

      {/* CONTACT */}
<section
  id="contact"
  className="scroll-mt-20 border-t border-white/10 bg-[#111111] px-6 pt-10 pb-24 md:px-12 md:pt-12 md:pb-32 lg:px-20"
>
  <p className="mb-5 text-xs tracking-[0.3em] text-blood">
    08 — THE INTERNET IS A SMALL PLACE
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
            @JAGRITSEN<span className="text-blood"></span>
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
          © {new Date().getFullYear()} JAGRITSEN. ALL RIGHTS RESERVED.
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
      className="group relative overflow-hidden border border-white/10 bg-[#111111] p-5 transition-colors duration-300 hover:border-blood md:p-7"
    >
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-blood/0 blur-3xl transition duration-500 group-hover:bg-blood/15" />

      <div className="relative mb-5 flex items-center justify-between">
        <span className="text-xs tracking-widest text-white/40">{number}</span>
        <ArrowUpRight className="text-white/40 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blood" />
      </div>

      <h3 className="relative font-display text-3xl transition duration-300 group-hover:text-blood md:text-4xl">
        {title}
      </h3>
      <p className="relative mt-3 text-sm text-white/50">{description}</p>
      <div className="relative mt-8 h-px w-10 bg-blood transition-all duration-300 group-hover:w-20" />
    </motion.a>
  );
}


export default App;
