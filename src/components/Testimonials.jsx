import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quote, Sparkles, X } from "lucide-react";
import { reveal, DURATION, EASE, STAGGER } from "../lib/motion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// ⚠️ These "figma:asset/..." imports often DON'T work in normal Vite.
// If you get an error, move images to src/assets and import like:
// import adiImage from "../assets/adi.png";
// import michaelImage from "../assets/michael.png";
import adiImage from "../assets/adi-avatar.webp";
import michaelImage from "../assets/michael-avatar.webp";

// Bundled locally so they get content-hashed and cannot expire, unlike the
// hotlinked LinkedIn URLs below.
import crishmiImage from "../assets/crishmi-costa.jpeg";
import nataliaImage from "../assets/natalia-boestad.webp";
import nimeshImage from "../assets/nimesh-k.jpeg";
import kristyImage from "../assets/kristy-stewart.jpeg";
import joyceImage from "../assets/joyce-chow.jpeg";
import toveImage from "../assets/tove-stahl.jpeg";
import asaImage from "../assets/asa-berglind.jpeg";
import wyomiImage from "../assets/wyomi-ranasinghe.jpeg";
import jamieImage from "../assets/jamie-byrne.webp";
import thomasImage from "../assets/thomas-wiberg.jpeg";
import dinushiImage from "../assets/dinushi-s.jpeg";

const testimonials = [
  {
    id: 1,
    text: "Oshadhi is a very knowledgeable UX person, and she is also very structured and able to drive progress. When she joined IFS I was impressed of her project management skills and combined with her UX knowledge she become a key to IFS well needed change in mindset. ",
    author: "Thomas Wiberg 🇸🇪",
    role: "VP of Projects group, IFS",
    tags: ["User Centricity", "Leadership"],
  },
  {
    id: 2,
    text: "Oshadhi is an excellent UX designer. She has been instrumental in taking our AI-based web application and putting into a well thought out UX design. She had also provided continuous feedback and helped enhance the user experience.",
    author: "Michael Cooray 🇦🇺",
    role: "CEO, HiAcuity",
    tags: ["Problem solving", "Innovation"],
  },
  {
    id: 3,
    text: "I've worked closely with Oshadi and her desktop design file just lights up the room! It was great working with Oshi, she always exchanged tips about designing and UX.",
    author: "Adi Hettiarachchi 🇦🇺",
    role: "Business Analysy at Australian Physiotherapy Association",
    tags: ["Problem Solving", "Interaction design"],
  },
  {
    id: 4,
    text: "Oshadhi is one of the best UIUX designers I have worked with and what keeps her ahead of many other designers are her her ability to emphasize with user and requirements elicitation at a BA capacity. She keeps learning and adheres with best practices and standards as much as possible. ",
    author: "Nimesh K. 🇱🇰",
    role: "Senior Project Manager, Rootcode",
    tags: ["Systems Thinking", "Process"],
  },
  {
    id: 5,
    text: "You trusted me to become a great UIUX Designer and gave me the chance to be the best I am. Thank you for everything you have taught me so far.",
    author: "Dinushi S.🇱🇰",
    role: "Associate UI /UX Designer, Rootcode ",
    tags: ["Mentoring"],
  },
  {
    id: 6,
    text: "I've seen her play a key role in shaping the early direction of our sustainability management efforts. She demonstrated strong leadership by proactively identifying user needs and translating them into intuituve design flows that aligned with our strategic goals.",
    author: "Champika S.🇱🇰",
    role: "Principal Programme Manager, IFS",
    tags: ["Design Leadership", "User Centricity"],
  },
  {
    id: 7,
    text: "Oshi volunteered at the St Mary's Anglican Girls' School i3 Program in February this year, assisting students with an introduction to Figma and FigJam. Thank you Oshi for supporting our students!",
    author: "Kristy Stewart 🇦🇺",
    role: "Technology and Enterprise Assistant, St Mary's Anglican Girls' School",
    tags: ["Mentoring", "Community"],
  },
  {
    id: 8,
    text: "I had the pleasure of working with Oshadhi on the ML Developer Portal at IFS.ai, which was designed to help non-technical users build AI use cases around predictive and generative AI.\n\nWhen she joined the project, the platform was very basic and mainly built just to make the functionality work. It had no proper navigation, no home page, and in reality, only someone with a strong ML background could understand how to use it. Our goal was to make it usable for a much wider audience.\n\nOshadhi took on this challenge from the ground up. She conducted usability testing with multiple user groups, carefully studied how people interacted with the platform, and led a full UX revamp. At the same time, she ensured the designs aligned with IFS standards and the long-term vision of the portal.\n\nWhat stood out most was her attention to detail and her ability to turn complex AI workflows into a clear and intuitive experience. Even though she did not originally come from an AI background, she took the time to research and understand the concepts well enough to design something that truly made sense for users.\n\nThe transformation of the platform was remarkable, and the feedback we received from application users clearly showed how much more usable it had become. Many of our data scientists were genuinely impressed when they saw the before-and-after comparison.\n\nI'm very grateful we had Oshadhi on this project, and I would highly recommend her to any team looking for a UI/UX professional who can simplify complex systems and design thoughtful, user-centered products.",
    author: "Crishmi Costa 🇬🇧",
    role: "Senior Manager, Applied AI Engineering @ IFS Loops",
    tags: ["AI & ML", "Usability Testing", "UX Revamp"],
  },
  {
    id: 9,
    text: "Oshadhi is a confident and motivated UX designer. Often working as the sole designer in a team, she freely shares her enthusiasm and UX knowledge, and is proactive in asking questions while anchoring decisions in user research and business context. I admire her curiosity and fearlessness. She easily adopts new ways of working, such as using AI in prototyping, and will no doubt continue to grow as an impactful product designer.",
    author: "Joyce Chow 🇸🇪",
    role: "Principal UX Designer",
    tags: ["User Research", "AI in Design"],
  },
  {
    id: 10,
    text: "Oshadhi is an engaged and committed person with a strong will to contribute to increasing UX maturity. She has contributed to the IFS design community by sharing her work and being interested and curious. I've enjoyed supporting her in her UX research efforts. She has been a positive contribution to growing UX maturity at IFS. She worked with energy and passion and have been willing to learn and spread the knowledge.",
    author: "Tove Stahl 🇸🇪",
    role: "Lead UX Researcher, IFS",
    tags: ["UX Maturity", "Community"],
  },
  {
    id: 11,
    text: "I had the opportunity to work with Oshadhi in the same product group at IFS, and I was continually impressed by her user-focused mindset and creativity. She approaches every task with dedication, keeping the user at the center while leveraging her strong UX methodology and tool expertise to guide teams toward better solutions.\n\nConfident, attentive, and proactive, she readily shares her expertise and explores new approaches, using tools like Fullstory to deepen her understanding of user behavior and uncover opportunities to improve outcomes. She combines hands-on collaboration with clear communication to refine processes and deliver solutions that consistently meet both user needs and business objectives. Oshadhi's dedication, creativity, and collaborative spirit make her a trusted team member, and I would highly recommend her for UX design, design leadership, or project management roles.",
    author: "Asa Berglind 🇸🇪",
    role: "Principal User Education Specialist, IFS",
    tags: ["User Centricity", "Collaboration"],
  },
  {
    id: 12,
    text: "I am happy to recommend Oshadhi Vanodhya based on my professional interactions with her while working as the Product Manager for the UX team. I came to know Oshadhi as a UX designer working on business applications, and through our shared UX and product environment, we interacted through ongoing collaboration, design discussions, and alignment around shared UX practices and foundations.\n\nOshadhi consistently demonstrated a positive and enthusiastic approach, along with a genuine eagerness to learn and engage with others. In shared UX spaces, she brought a thoughtful and respectful presence, actively participating in discussions and contributing ideas with a clear focus on understanding user needs and delivering value through the product. She showed an appreciation for collaboration, common design principles, and working collectively to create meaningful user experiences. Throughout our interactions, she conducted herself professionally, demonstrating care, skill, and awareness in how UX decisions support both users and the product. Based on these experiences, I believe she would be a valued addition to any UX team.",
    author: "Wyomi Ranasinghe 🇱🇰",
    role: "Head of Research and Innovation, Platned",
    tags: ["Collaboration", "Design Principles"],
  },
  {
    id: 13,
    text: "I've had the pleasure of getting to know Oshadhi since she joined IFS, and I've been impressed by her dedication to UX and her strong sense of ownership in her work.\n\nWhat stands out most about Oshadhi is her genuine passion for our users. She actively seeks opportunities to deepen her understanding, whether through research, collaboration beyond her product group, or engagement in the Design Guild. She is detail-oriented and thoughtful in her approach, always eager to do the right thing and ensure her work is well considered.\n\nOshadhi consistently brings meaningful insights to discussions and approaches her work with enthusiasm and care. Her commitment and passion make her a valuable team member, and I'm confident she will continue to grow and make a positive impact.",
    author: "Natalia Boestad 🇸🇪",
    role: "Director, Research & Design, IFS Design",
    tags: ["Ownership", "User Centricity"],
  },
  {
    id: 14,
    text: "You have such an inquisitive approach to design and learning, It was something that encouraged me to explore more.",
    author: "Jamie Byrne 🇬🇧",
    role: "Senior Service Designer",
    tags: ["Curiosity", "Mentoring"],
  },
];

// Every avatar is bundled locally and content-hashed. Nothing is hotlinked:
// LinkedIn and Google URLs carry expiring tokens and block hotlinking, so they
// break over time.
const USER_IMAGES = {
  1: thomasImage, // Thomas
  2: michaelImage, // Michael
  3: adiImage, // Adi
  4: nimeshImage, // Nimesh
  5: dinushiImage, // Dinushi
  // 6: (no image provided)
  7: kristyImage, // Kristy
  8: crishmiImage, // Crishmi
  9: joyceImage, // Joyce
  10: toveImage, // Tove
  11: asaImage, // Asa
  12: wyomiImage, // Wyomi
  13: nataliaImage, // Natalia
  14: jamieImage, // Jamie
};

// Quotes range from one line to six paragraphs. Long ones collapse behind a
// fade with a Read more toggle — left full height, a 1,900-character quote
// would stretch its marquee row to several screens tall.
const COLLAPSED_HEIGHT = { desktop: 260, mobile: 150 };
const FADE = "linear-gradient(to bottom, #000 62%, transparent 100%)";

const ACCENTS = {
  violet: {
    quote: "text-violet-400/40",
    role: "text-violet-200",
    fallback: "bg-gradient-to-br from-violet-600 to-indigo-600",
  },
  indigo: {
    quote: "text-indigo-400/40",
    role: "text-indigo-200",
    fallback: "bg-gradient-to-br from-indigo-600 to-violet-600",
  },
  mobile: {
    quote: "text-violet-500/30",
    role: "text-slate-400",
    fallback: "bg-gradient-to-br from-violet-600 to-indigo-600",
  },
};

// A photo that is missing, expired or blocked hides itself so the author's
// initials show instead of a broken image.
function AvatarPhoto({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={96}
      height={96}
      onError={() => setFailed(true)}
      className="aspect-square h-full w-full object-cover"
    />
  );
}

const splitParagraphs = (text) => text.trim().split(/\n{2,}/);

function TestimonialCard({
  testimonial,
  imgUrl,
  variant = "desktop",
  accent,
  onExpand,
}) {
  const bodyRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const isMobile = variant === "mobile";
  const maxHeight = isMobile ? COLLAPSED_HEIGHT.mobile : COLLAPSED_HEIGHT.desktop;
  const tone = ACCENTS[accent] || ACCENTS.violet;

  useEffect(() => {
    const element = bodyRef.current;
    if (!element) return;
    setIsOverflowing(element.scrollHeight > maxHeight + 8);
  }, [maxHeight, testimonial.text]);

  const paragraphs = splitParagraphs(testimonial.text);

  const bodyStyle = {
    maxHeight: `${maxHeight}px`,
    overflow: "hidden",
    ...(isOverflowing ? { maskImage: FADE, WebkitMaskImage: FADE } : {}),
  };

  return (
    <>
      <Quote className={`${isMobile ? "w-6 h-6 mb-4" : "w-8 h-8 mb-6"} ${tone.quote}`} />

      <div className={isMobile ? "mb-4" : "flex-grow mb-6"}>
        <div ref={bodyRef} style={bodyStyle} className="space-y-4">
          {paragraphs.map((paragraph, i) => (
            <p
              key={i}
              className={
                isMobile
                  ? "text-base text-slate-200 leading-relaxed font-light"
                  : "text-lg md:text-xl text-slate-200 leading-relaxed font-light"
              }
            >
              {i === 0 ? "“" : ""}
              {paragraph}
              {i === paragraphs.length - 1 ? "”" : ""}
            </p>
          ))}
        </div>

        {isOverflowing && (
          <button
            type="button"
            onClick={onExpand}
            aria-haspopup="dialog"
            className="mt-4 inline-block py-1.5 text-sm font-medium text-violet-300 hover:text-white underline transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-sm"
          >
            Read more
          </button>
        )}
      </div>

      <div
        className={
          isMobile
            ? "flex items-center gap-3"
            : "flex items-center gap-4 pt-6 border-t border-white/5"
        }
      >
        <Avatar
          className={
            isMobile
              ? "h-8 w-8 border border-white/10"
              : "h-12 w-12 border border-white/10 shadow-lg"
          }
        >
          <AvatarPhoto src={imgUrl} alt={testimonial.author} />
          <AvatarFallback
            className={`${tone.fallback} text-white font-medium ${isMobile ? "text-xs" : ""}`}
          >
            {testimonial.author?.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h4
            className={`text-white font-medium ${isMobile ? "text-sm" : "text-base"}`}
          >
            {testimonial.author}
          </h4>
          {testimonial.role && (
            <p className={`${tone.role} ${isMobile ? "text-xs" : "text-sm"}`}>
              {testimonial.role}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

// Full quote in a dialog. The body scrolls internally rather than the page, so
// a six-paragraph quote stays readable on a short mobile viewport.
function TestimonialModal({ testimonial, imgUrl, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!testimonial) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    // Lock the page behind the dialog so scrolling affects the quote only.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [testimonial, onClose]);

  return (
    <AnimatePresence>
      {testimonial && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Testimonial from ${testimonial.author}`}
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              // A dialog answers a tap, so it stays on the quick class rather
              // than the 0.8s content entrance — but on the site's curve, not a
              // second one of its own.
              transition={{ duration: DURATION.overlay, ease: EASE }}
              className="relative w-full max-w-2xl bg-slate-900 border-0 sm:border border-white/10 sm:rounded-2xl shadow-2xl flex flex-col"
              // 100% of the padded wrapper: full-bleed on mobile, inset on desktop.
              style={{ maxHeight: "100%" }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent pointer-events-none sm:rounded-2xl" />

              {/* Header */}
              <div className="relative flex items-start gap-4 p-6 pr-12 border-b border-white/10 shrink-0">
                <Avatar className="h-12 w-12 border border-white/10 shadow-lg shrink-0">
                  <AvatarPhoto src={imgUrl} alt={testimonial.author} />
                  <AvatarFallback className="bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-medium">
                    {testimonial.author?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div style={{ minWidth: 0 }}>
                  <h3 className="text-white font-medium text-base">
                    {testimonial.author}
                  </h3>
                  {testimonial.role && (
                    <p className="text-violet-200 text-sm">{testimonial.role}</p>
                  )}
                </div>

                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close testimonial"
                  className="absolute top-4 right-4 p-3 rounded-full hover:bg-white/5 transition-colors text-slate-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable quote */}
              <div
                className="relative p-6 space-y-4"
                // min-height:0 is what lets a flex child actually shrink and scroll.
                style={{
                  flex: "1 1 auto",
                  minHeight: 0,
                  overflowY: "auto",
                  overscrollBehavior: "contain",
                }}
              >
                <Quote className="w-8 h-8 text-violet-400/40" />
                {splitParagraphs(testimonial.text).map((paragraph, i, all) => (
                  <p
                    key={i}
                    className="text-base md:text-lg text-slate-200 leading-relaxed font-light"
                  >
                    {i === 0 ? "“" : ""}
                    {paragraph}
                    {i === all.length - 1 ? "”" : ""}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeQuote, setActiveQuote] = useState(null);
  const closeQuote = useCallback(() => setActiveQuote(null), []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length,
    );
  }, []);

  // Keyboard navigation (JS version: removed KeyboardEvent type)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  return (
    <section
      id="kind-words"
      className="py-24 relative bg-[#020617] overflow-hidden flex flex-col items-center justify-center min-h-[800px]"
    >
      <style>{`
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scroll-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        @keyframes scroll-up {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .animate-scroll-left {
          animation: scroll-left 60s linear infinite;
        }
        .animate-scroll-right {
          animation: scroll-right 60s linear infinite;
        }
        .animate-scroll-up {
          animation: scroll-up 30s linear infinite;
        }
        .pause-on-hover:hover,
        .pause-on-hover:focus-within {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-scroll-left,
          .animate-scroll-right,
          .animate-scroll-up {
            animation-play-state: paused;
          }
        }
      `}</style>

      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px]" />
      </div>

      <div className="w-full relative z-10">
        {/* Header */}
        <div className="container mx-auto px-4 text-center mb-20">
          <motion.div
            {...reveal()}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm mb-6"
          >
            <Sparkles className="w-3 h-3 text-violet-300" />
            <span className="text-xs font-medium text-violet-200 uppercase tracking-wider">
              Testimonials
            </span>
          </motion.div>

          {/* The badge animated and the heading it introduces did not, so the
              two halves of one header arrived separately. */}
          <motion.h2
            {...reveal(STAGGER.lead)}
            className="text-4xl md:text-6xl font-serif italic text-white mb-6"
          >
            Kind Words
          </motion.h2>
          <motion.p
            {...reveal(STAGGER.lead * 2)}
            className="text-slate-400 max-w-lg mx-auto text-lg font-light"
          >
            Feedback from leaders, colleagues, and clients I&apos;ve had the
            privilege to work with.
          </motion.p>
        </div>

        {/* Desktop: Horizontal Marquees */}
        <div className="hidden md:flex flex-col gap-10 md:gap-14 relative">
          {/* Gradient Masks for edges */}
          <div className="absolute inset-y-0 left-0 w-12 md:w-32 bg-gradient-to-r from-[#020617] to-transparent z-20 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-12 md:w-32 bg-gradient-to-l from-[#020617] to-transparent z-20 pointer-events-none" />

          {/* Row 1: Leftward Scroll */}
          <div className="flex overflow-hidden group">
            <div className="flex gap-6 md:gap-8 pl-6 md:pl-8 animate-scroll-left pause-on-hover w-max will-change-transform">
              {[...testimonials, ...testimonials]
                .filter((_, i) => i % 2 === 0)
                .map((testimonial, i) => {
                  const imgUrl = USER_IMAGES[testimonial.id];

                  return (
                    <div
                      key={`row1-${testimonial.id}-${i}`}
                      className="w-[350px] md:w-[500px] shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-[23px]"
                      tabIndex={0}
                    >
                      <div className="h-full w-full p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-white/0 overflow-hidden group/card hover:scale-[1.02] transition-transform duration-300">
                        <div className="relative bg-[#0B1021]/80 backdrop-blur-xl p-8 md:p-10 rounded-[23px] h-full flex flex-col border border-white/5 transition-colors hover:bg-[#0B1021]/90">
                          <TestimonialCard
                            testimonial={testimonial}
                            imgUrl={imgUrl}
                            accent="violet"
                            onExpand={() => setActiveQuote(testimonial)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Row 2: Rightward Scroll */}
          <div className="flex overflow-hidden group">
            <div className="flex gap-6 md:gap-8 pl-6 md:pl-8 animate-scroll-right pause-on-hover w-max will-change-transform">
              {[...testimonials, ...testimonials]
                .filter((_, i) => i % 2 !== 0)
                .map((testimonial, i) => {
                  const imgUrl = USER_IMAGES[testimonial.id];

                  return (
                    <div
                      key={`row2-${testimonial.id}-${i}`}
                      className="w-[350px] md:w-[500px] shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-[23px]"
                      tabIndex={0}
                    >
                      <div className="h-full w-full p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-white/0 overflow-hidden group/card hover:scale-[1.02] transition-transform duration-300">
                        <div className="relative bg-[#0B1021]/80 backdrop-blur-xl p-8 md:p-10 rounded-[23px] h-full flex flex-col border border-white/5 transition-colors hover:bg-[#0B1021]/90">
                          <TestimonialCard
                            testimonial={testimonial}
                            imgUrl={imgUrl}
                            accent="indigo"
                            onExpand={() => setActiveQuote(testimonial)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Mobile: Single Vertical Marquee */}
        <div className="md:hidden relative h-[600px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]">
          <div className="flex flex-col gap-6 pb-6 animate-scroll-up pause-on-hover will-change-transform">
            {[...testimonials, ...testimonials].map((testimonial, i) => {
              const imgUrl = USER_IMAGES[testimonial.id];

              return (
                <div
                  key={`mobile-${testimonial.id}-${i}`}
                  className="w-full p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-white/0 overflow-hidden shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-[23px]"
                  tabIndex={0}
                >
                  <div className="relative bg-[#0B1021]/90 backdrop-blur-md p-6 rounded-[23px] h-full">
                    <TestimonialCard
                      testimonial={testimonial}
                      imgUrl={imgUrl}
                      variant="mobile"
                      accent="mobile"
                      onExpand={() => setActiveQuote(testimonial)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TestimonialModal
        testimonial={activeQuote}
        imgUrl={activeQuote ? USER_IMAGES[activeQuote.id] : undefined}
        onClose={closeQuote}
      />
    </section>
  );
}
