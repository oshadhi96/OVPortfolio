import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { useRef, useState } from "react";
import { Clock, Users, ShieldCheck } from "lucide-react";
import { revealItem } from "../lib/motion";

const metrics = [
  {
    id: 1,
    value: "1.1 mo",
    label: "R&D onboarding time",
    description:
      "Reduced onboarding for R&D teams through UX improvements on an AI developer portal.",
    icon: Clock,
  },
  {
    id: 2,
    value: "33%",
    label: "First contact resolution",
    description:
      "Improvement achieved for a sustainability focused SaaS product.",
    icon: Users,
  },
  {
    id: 3,
    value: "$2B+",
    label: "Business value saved",
    description:
      "Helped save 3 businesses worth more than $2B AUD, with the help of AI.",
    icon: ShieldCheck,
  },
];

// Scroll-linked colour ramp: metrics start recessed and resolve to full
// contrast as the band rises into view, receding again on the way back, so
// the shift reads while scrolling in either direction.
//
// Both ends of every ramp clear AA contrast on #020617 on their own, so a
// stalled or unsupported ramp can never leave text unreadable. Body copy is
// left static for the same reason.
const DIM_VALUE = "rgb(100, 116, 139)"; // slate-500, AA-large
const LIT_VALUE = "rgb(255, 255, 255)";
const DIM_LABEL = "rgb(148, 163, 184)"; // slate-400
const LIT_LABEL = "rgb(255, 255, 255)";

// The hover surface sits on a negative inset so revealing a border never
// nudges the text off the Hero's alignment. No negative-inset utility exists
// in this project's prebuilt stylesheet, so these are applied inline.
const HOVER_INSET = { top: "-1.5rem", right: "-1.25rem", bottom: "-1.5rem", left: "-1.25rem" };
const SPOTLIGHT_OFFSET_X = "1.25rem";
const SPOTLIGHT_OFFSET_Y = "1.5rem";

export function ImpactMetrics() {
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  return (
    // Wrapper mirrors the Hero container so the stats sit on exactly the same
    // optical edges as the hero copy above them.
    <section ref={sectionRef} className="relative z-20 pt-2 pb-20 md:pb-32">
      <div className="container mx-auto max-w-8xl p-[0px] md:px-6 relative z-10">
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-12 px-[16px]">
          {metrics.map((metric, index) => (
            <MetricItem
              key={metric.id}
              metric={metric}
              index={index}
              progress={scrollYProgress}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function MetricItem({ metric, index, progress }) {
  const Icon = metric.icon;
  const itemRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Stagger the ramp so the three metrics resolve left to right.
  const from = index * 0.1;
  const to = from + 0.55;

  const smooth = useSpring(progress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  const valueColor = useTransform(smooth, [from, to], [DIM_VALUE, LIT_VALUE]);
  const labelColor = useTransform(smooth, [from, to], [DIM_LABEL, LIT_LABEL]);

  const handlePointerMove = (event) => {
    const element = itemRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setPointer({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  };

  // The entrance was on its own curve — [0.22, 1, 0.36, 1] over 0.6s, a
  // noticeably snappier ease than the hero's — so the metrics row arrived on a
  // different rhythm from the section above it. It now shares the site's.
  return (
    <motion.li
      ref={itemRef}
      onMouseMove={handlePointerMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...revealItem(index)}
      className="group relative"
    >
      {/* Hover surface: border reveal + cursor-tracking spotlight. */}
      <div
        style={HOVER_INSET}
        className={`pointer-events-none absolute rounded-2xl border overflow-hidden transition-colors duration-300 ${
          isHovered ? "border-violet-500/30" : "border-transparent"
        }`}
      >
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(420px circle at calc(${pointer.x}px + ${SPOTLIGHT_OFFSET_X}) calc(${pointer.y}px + ${SPOTLIGHT_OFFSET_Y}), rgba(139, 92, 246, 0.13), transparent 45%)`,
          }}
        />
      </div>

      {/* Hairline rule at rest, handing off to the hover border. */}
      <div
        className={`relative h-px w-full transition-colors duration-300 ${
          isHovered ? "bg-transparent" : "bg-white/10"
        }`}
      />

      <div className="relative pt-6">
        <div className="flex items-start gap-3">
          <Icon
            className="w-8 h-8 shrink-0 mt-2 text-violet-400"
            aria-hidden="true"
          />
          <motion.p
            style={reduceMotion ? undefined : { color: valueColor }}
            className="font-serif text-5xl md:text-6xl text-white tracking-tight leading-none"
          >
            {metric.value}
          </motion.p>
        </div>

        <motion.h3
          style={reduceMotion ? undefined : { color: labelColor }}
          className="mt-6 font-sans text-lg font-semibold text-white"
        >
          {metric.label}
        </motion.h3>

        <p className="mt-2 max-w-sm text-slate-400 leading-relaxed">
          {metric.description}
        </p>
      </div>
    </motion.li>
  );
}
