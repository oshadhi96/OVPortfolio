import React, {
  useState,
  memo,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { Badge } from "./ui/badge";
import { ArrowUpRight, Clock, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PasswordModal } from "./PasswordModal";
import { useAuth } from "../contexts/AuthContext";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import ReactGA from "react-ga4";
import swedishFitnessOverview from "../assets/work-brp-systems.webp";
import expertRepublicImage from "../assets/work-expert-republic.webp";
import aiVideo from "../assets/AIvideo.mp4";
import sustainability from "../assets/Sustainability.mp4";
import aiVideoPoster from "../assets/ai-portal-poster.webp";
import sustainabilityPoster from "../assets/sustainability-poster.webp";

// ─── GA4 Helpers ──────────────────────────────────────────────────────────────

function useTrackSectionView(eventName) {
  const ref = useRef(null);
  const fired = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !fired.current) {
          fired.current = true;
          ReactGA.event(eventName, { page_path: window.location.pathname });
          console.log("✅ GA4 event fired:", eventName);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [eventName]);

  return ref;
}

function isExternalLink(url) {
  return url && (url.startsWith("http://") || url.startsWith("https://"));
}

function toEventSlug(title) {
  return (
    "click_" +
    title
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .slice(0, 35)
  );
}

function trackCardClick(cardTitle, cardUrl) {
  const eventName = toEventSlug(cardTitle);
  ReactGA.event(eventName, {
    card_url: cardUrl,
    page_path: window.location.pathname,
    source: "home_page",
  });
  console.log("✅ GA4 event fired:", eventName, { cardUrl });
}

function trackExternalLinkClick(cardTitle, cardUrl) {
  const eventName = toEventSlug(cardTitle) + "_external";
  ReactGA.event(eventName, {
    external_url: cardUrl,
    page_path: window.location.pathname,
    source: "home_page",
  });
  console.log("✅ GA4 event fired:", eventName, { cardUrl });
}

// ─── Theme configuration ──────────────────────────────────────────────────────

const THEMES = {
  purple: {
    bg: "bg-slate-950",
    border: "border-violet-500/20",
    title: "text-white group-hover:text-violet-200",
    body: "text-slate-400",
    meta: "text-violet-300",
    divider: "bg-violet-500/20",
    badge:
      "bg-violet-500/10 border-violet-500/20 text-violet-200 hover:bg-violet-500/20",
    button:
      "text-white group-hover:text-violet-300 border-transparent group-hover:border-violet-500/50",
    icon: "text-violet-400",
    pulse: "bg-violet-400",
    imageOverlay: "from-transparent via-transparent to-slate-950/80",
    mobileOverlay: "from-slate-950 via-slate-950/90",
  },
  blue: {
    bg: "bg-slate-950",
    border: "border-blue-500/20",
    title: "text-white group-hover:text-blue-200",
    body: "text-slate-400",
    meta: "text-blue-300",
    divider: "bg-blue-500/20",
    badge:
      "bg-blue-500/10 border-blue-500/20 text-blue-200 hover:bg-blue-500/20",
    button:
      "text-white group-hover:text-blue-300 border-transparent group-hover:border-blue-500/50",
    icon: "text-blue-400",
    pulse: "bg-blue-400",
    imageOverlay: "from-transparent via-transparent to-slate-950/80",
    mobileOverlay: "from-slate-950 via-slate-950/90",
  },
  emerald: {
    bg: "bg-slate-950",
    border: "border-emerald-500/20",
    title: "text-white group-hover:text-emerald-200",
    body: "text-slate-400",
    meta: "text-emerald-300",
    divider: "bg-emerald-500/20",
    badge:
      "bg-emerald-500/10 border-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20",
    button:
      "text-white group-hover:text-emerald-300 border-transparent group-hover:border-emerald-500/50",
    icon: "text-emerald-400",
    pulse: "bg-emerald-400",
    imageOverlay: "from-transparent via-transparent to-slate-950/80",
    mobileOverlay: "from-slate-950 via-slate-950/90",
  },
  rose: {
    bg: "bg-slate-950",
    border: "border-rose-500/20",
    title: "text-white group-hover:text-rose-200",
    body: "text-slate-400",
    meta: "text-rose-300",
    divider: "bg-rose-500/20",
    badge:
      "bg-rose-500/10 border-rose-500/20 text-rose-200 hover:bg-rose-500/20",
    button:
      "text-white group-hover:text-rose-300 border-transparent group-hover:border-rose-500/50",
    icon: "text-rose-400",
    pulse: "bg-rose-400",
    imageOverlay: "from-transparent via-transparent to-slate-950/80",
    mobileOverlay: "from-slate-950 via-slate-950/90",
  },
};

// ─── Projects ─────────────────────────────────────────────────────────────────

const projects = [
  {
    id: 1,
    title: "IFS.ai Developer Portal",
    company: "IFS",
    headline:
      "Accelerating machine learning and LLM use case innovation with a centralized portal for developers.",
    tags: ["Enterprise UX", "AI", "B2B"],
    readTime: "2 min read",
    video: aiVideo,
    poster: aiVideoPoster,
    link: "/work/ifs-ai",
    isLocked: true,
    theme: "purple",
  },
  {
    id: 4,
    title:
      "Defining the future fitness experience for one of Sweden's largest B2B enterprise software solution providers 🇸🇪",
    company: "Sweden company",
    headline: "Modernizing legacy ERP software for fitness industry.",
    tags: ["SaaS", "B2B", "Mobile", "Web"],
    readTime: "5 min read",
    image: swedishFitnessOverview,
    link: "/work/brp-systems",
    isLocked: true,
    type: "featured",
    theme: "blue",
  },
  {
    id: 2,
    title: "From uncertainty to certainty with Sustainability Management",
    company: "IFS",
    headline:
      "Helped shape a new sustainability management solution that reached 6M EUR TCV and 1M EUR ARR within 11 months of release.",
    tags: ["Enterprise UX", "Sustainability", "Leadership", "B2B", "SaaS"],
    readTime: "3 min read",
    video: sustainability,
    poster: sustainabilityPoster,
    link: "/work/ifs-sustainability",
    isLocked: true,
    theme: "emerald",
  },
  {
    id: 5,
    title:
      "Increasing conversion rates and reducing support costs to optimize businesses during COVID",
    company: "Rootcode",
    headline:
      "Connecting users with industry experts for 1-on-1 video consultations.",
    tags: ["Consumer UX", "Marketplace", "Mobile"],
    readTime: "3 min read",
    image: expertRepublicImage,
    link: "/work/expert-republic",
    isLocked: true,
    theme: "rose",
  },
];

// ─── Animation configs ────────────────────────────────────────────────────────

const HEADER_ANIMATION = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const CARD_TRANSITION_BASE = { duration: 0.5 };

// Two separate breakpoints, because they answer different questions.
//
// MD (768px) — is this screen wide enough for the two-column card layout and
// worth spending video bytes on? Tablets qualify.
//
// LG (1024px) — should the cards stack? The sticky stack needs a tall viewport
// and a pointer to read well. On phones and tablets it fights the user's own
// scrolling, so those sizes get a plain vertical list instead.
const MD_QUERY = "(min-width: 768px)";
const LG_QUERY = "(min-width: 1024px)";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    mql.addEventListener("change", onChange);
    setMatches(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

const useIsDesktop = () => useMediaQuery(MD_QUERY);

// `lg:sticky` and `lg:top-[…]` do not exist in this project's precompiled
// stylesheet, so the stack is applied as an inline style rather than a class
// that would silently no-op.
const useIsStacked = () => useMediaQuery(LG_QUERY);

// The preview videos are decorative product montages. Attaching `src` up front
// makes every visitor download them before they have scrolled anywhere near the
// card, which dominated the page weight. Instead the poster renders immediately
// and the video is only attached once the card is close to the viewport — and
// never on small screens or under a data-saver / reduced-motion preference,
// where the poster alone is the better experience.
const VIDEO_ROOT_MARGIN = "200px";

function prefersLightweightMedia() {
  if (typeof navigator === "undefined") return false;
  const connection =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  if (!connection) return false;
  if (connection.saveData) return true;
  return /(^|-)2g$/.test(connection.effectiveType || "");
}

const LazyVideo = memo(function LazyVideo({ src, poster, alt, className }) {
  const containerRef = useRef(null);
  const isDesktop = useIsDesktop();
  const reduceMotion = useReducedMotion();
  const [shouldLoad, setShouldLoad] = useState(false);

  const videoAllowed = isDesktop && !reduceMotion;

  useEffect(() => {
    if (!videoAllowed || shouldLoad) return;
    if (prefersLightweightMedia()) return;

    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: VIDEO_ROOT_MARGIN },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [videoAllowed, shouldLoad]);

  return (
    <div ref={containerRef} className="w-full h-full">
      {shouldLoad ? (
        <video
          src={src}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          // The element is only mounted once the card is in view, so that
          // mount *is* the gate. `preload="none"` here would fight autoplay —
          // Safari honours it and refuses to start.
          preload="auto"
          aria-label={alt}
          className={className}
        />
      ) : (
        <img
          src={poster}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={className}
        />
      )}
    </div>
  );
});

// Only box-shadow and border-color should transition on hover. `transition-all`
// on a sticky, stacked card forces the compositor to re-evaluate every
// property on each scroll frame, which is what made the stack stutter.
const CARD_HOVER_TRANSITION = {
  transition: "box-shadow 500ms ease, border-color 500ms ease",
};

const getGuestOverviewPath = (projectId) => {
  if (projectId === "expert-republic")
    return "/work/expert-republic-guest-overview";
  if (projectId === "brp-systems")
    return "/work/swedish-fitness-guest-overview";
  return undefined;
};

// ─── WorkPreview ──────────────────────────────────────────────────────────────

export function WorkPreview() {
  const sectionRef = useTrackSectionView("selected_work_section_viewed");
  const isStacked = useIsStacked();

  return (
    <section ref={sectionRef} id="work" className="py-12 md:py-24 relative">
      <div className="absolute inset-0 overflow-x-hidden pointer-events-none">
        <div className="absolute right-0 bottom-0 w-[600px] h-[600px] bg-violet-900/10 blur-[120px] rounded-full" />
      </div>

      <div className="container mx-auto max-w-8xl px-4 md:px-6 relative z-10">
        <motion.div
          {...HEADER_ANIMATION}
          className="flex flex-col md:flex-row justify-between items-end mb-8 md:mb-16 gap-6"
        >
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-serif italic text-white mb-6">
              Selected Work
            </h2>
            <p className="text-slate-400 text-lg">
              Featured case studies demonstrating impact across enterprise,
              consumer, and sustainability sectors.
            </p>
          </div>
          <Link
            to="/work"
            onClick={() => trackCardClick("View All Projects", "/work")}
            className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 text-white hover:bg-white/5 hover:border-violet-500/30 transition-all duration-300 group"
          >
            <span>View All Projects</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </motion.div>

        {/* Stacked cards overlap deliberately, so the gap collapses to 0 only
            at that size. Everywhere else they are a normal list and need real
            separation between them. */}
        <div
          className="flex flex-col pb-12 md:pb-24 relative"
          style={{ gap: isStacked ? 0 : "2rem" }}
        >
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              total={projects.length}
            />
          ))}
        </div>

        <div className="mt-4 text-center md:hidden relative z-20">
          <Link
            to="/work"
            onClick={() => trackCardClick("View All Projects", "/work")}
            className="secondary-cta flex w-full justify-center items-center gap-2"
          >
            <span>View All Projects</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── ProjectCard ──────────────────────────────────────────────────────────────

const ProjectCard = memo(function ProjectCard({ project, index }) {
  const navigate = useNavigate();
  const { unlockProject, setGuestView } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const theme = THEMES[project.theme] || THEMES.purple;

  const projectId = useMemo(
    () => (project.link ? project.link.replace("/work/", "") : ""),
    [project.link],
  );

  const guestOverviewPath = useMemo(
    () => getGuestOverviewPath(projectId),
    [projectId],
  );

  const isStacked = useIsStacked();
  const reduceMotion = useReducedMotion();

  const cardMotion = useMemo(() => {
    if (reduceMotion) {
      return {
        initial: { opacity: 1, y: 0 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0 },
      };
    }

    // Only the stacked layout gets the staggered, longer-travel entrance —
    // it reads as one choreographed deck. A plain list wants each card to
    // resolve on its own as it arrives.
    if (isStacked) {
      return {
        initial: { opacity: 0, y: 48 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-10%" },
        transition: {
          ...CARD_TRANSITION_BASE,
          delay: index * 0.08,
          ease: [0.22, 1, 0.36, 1],
        },
      };
    }

    return {
      initial: { opacity: 0, y: 16 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true, margin: "0px 0px -12% 0px" },
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    };
  }, [isStacked, reduceMotion, index]);

  const handleCardClick = useCallback(
    (e) => {
      if (project.isLocked) {
        e.preventDefault();
        e.stopPropagation();
        setShowPasswordModal(true);
      }
    },
    [project.isLocked],
  );

  const handleUnlock = useCallback(
    async (password) => {
      const success = await unlockProject(
        projectId,
        password,
        project.link,
        project.title,
      );
      if (success) {
        setShowPasswordModal(false);
        navigate(project.link);
      }
      return success;
    },
    [projectId, project.link, project.title, unlockProject, navigate],
  );

  const handleGuestView = useCallback(() => {
    setGuestView(projectId);
    setShowPasswordModal(false);
    navigate(guestOverviewPath || project.link);
  }, [projectId, project.link, guestOverviewPath, setGuestView, navigate]);

  const stickyTop = 120 + index * 20;

  return (
    <>
      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onUnlock={handleUnlock}
        onViewAsGuest={handleGuestView}
        projectTitle={project.title}
        guestOverviewPath={guestOverviewPath}
      />

      <div
        className="relative"
        style={
          isStacked
            ? { position: "sticky", top: stickyTop, zIndex: 10 + index }
            : { zIndex: 10 + index }
        }
      >
        <motion.div
          key={project.id}
          {...cardMotion}
          style={CARD_HOVER_TRANSITION}
          className={`group flex flex-col md:grid md:grid-cols-2 ${theme.bg} border ${theme.border} rounded-3xl overflow-x-hidden hover:shadow-2xl hover:shadow-violet-900/10 shadow-xl`}
          data-project-card
        >
          {/* Card Content - Left Side */}
          <div className="flex flex-col justify-center p-8 md:p-16 order-2 md:order-1 relative z-20 gap-8">
            <div className="flex flex-wrap items-center gap-4">
              <div
                className={`flex items-center gap-2 text-sm font-medium ${theme.meta}`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${theme.pulse} animate-pulse`}
                />
                {project.company}
              </div>
              <div className={`w-px h-4 ${theme.divider}`} />
              <div
                className={`flex items-center gap-1.5 text-sm font-medium ${theme.meta}`}
              >
                <Clock className="w-3.5 h-3.5" />
                {project.readTime}
              </div>
            </div>

            <div>
              <h3
                className={`text-2xl md:text-3xl lg:text-4xl font-serif ${theme.title} mb-6 leading-tight`}
              >
                {project.title}
              </h3>
              <p
                className={`text-md md:text-lg leading-relaxed mb-8 font-light ${theme.body}`}
              >
                {project.headline}
              </p>
              <div className="flex flex-wrap gap-3">
                {project.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={`${theme.badge} font-normal px-4 py-1.5`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-2">
              <span
                className={`inline-flex items-center gap-3 text-base font-medium ${theme.button} transition-colors pb-1 border-b border-transparent`}
              >
                {project.isLocked ? "Read Case Study" : "View Case Study"}
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
              </span>
            </div>
          </div>

          {/* Card Image / Video - Right Side */}
          <div className="relative h-64 md:h-full min-h-[300px] order-1 md:order-2 p-4 md:p-10">
            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-sm">
              {project.video ? (
                <LazyVideo
                  src={project.video}
                  poster={project.poster}
                  alt={project.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              ) : (
                <ImageWithFallback
                  src={project.image}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              )}
              <div
                className={`absolute inset-0 bg-gradient-to-l ${theme.imageOverlay}`}
              />
              <div
                className={`md:hidden absolute inset-0 bg-gradient-to-t ${theme.mobileOverlay} opacity-30`}
              />
            </div>
          </div>

          {/* Full Card Click Handler */}
          {project.isLocked ? (
            <button
              onClick={(e) => {
                trackCardClick(project.title, project.link);

                const ifsAiPath = project.link.includes("ifs-ai")
                  ? "/work/ifs-ai-guest-overview"
                  : null;
                const sustainabilityPath = project.link.includes(
                  "ifs-sustainability",
                )
                  ? "/work/ifs-sustainability-guest-overview"
                  : null;
                const targetPath =
                  ifsAiPath || sustainabilityPath || guestOverviewPath;

                if (targetPath) {
                  e.preventDefault();
                  setGuestView(projectId);
                  navigate(targetPath);
                } else {
                  handleCardClick(e);
                }
              }}
              className="absolute inset-0 z-30 rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 cursor-pointer hover:bg-violet-500/5 hover:ring-1 hover:ring-violet-500/30 transition-all duration-300"
              aria-label={`Unlock ${project.title}`}
            />
          ) : isExternalLink(project.link) ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackCardClick(project.title, project.link);
                trackExternalLinkClick(project.title, project.link);
              }}
              className="absolute inset-0 z-30 rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <span className="sr-only">
                View case study for {project.title}
              </span>
            </a>
          ) : (
            <Link
              to={project.link}
              onClick={() => trackCardClick(project.title, project.link)}
              className="absolute inset-0 z-30 rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <span className="sr-only">
                View case study for {project.title}
              </span>
            </Link>
          )}
        </motion.div>
      </div>
    </>
  );
});
