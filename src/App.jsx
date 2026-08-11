import { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import { LoadingScreen } from "./components/LoadingScreen";
import { trackRouteImport, useRouteLoading } from "./lib/routeLoading";
import { installRoutePrefetching, registerRoute } from "./lib/prefetch";
import { AuthProvider } from "./contexts/AuthContext";
import { PageTransition } from "./components/PageTransition";
import { RouteProgress } from "./components/RouteProgress";

// The landing page is the entry point for almost every visitor, so it stays in
// the main bundle — code-splitting it would only add a round trip. Every other
// route is loaded on demand: previously all 20 pages (including twelve
// image-heavy case studies) shipped in a single chunk that every mobile visitor
// had to download and parse before the home page could render.
import { Home } from "./components/Home";

const named = (path, loader, name) => {
  // The same loader is handed to the prefetcher, which calls it directly rather
  // than through trackRouteImport — warming a chunk must not register as a
  // navigation in flight, or hovering a link would flash the route loader.
  registerRoute(path, loader);
  return lazy(() => trackRouteImport(loader).then((m) => ({ default: m[name] })));
};

// Pages
const AboutPage = named(
  "/about",
  () => import("./components/AboutPage"),
  "AboutPage",
);
const SpeakingJournalPage = named(
  "/journal",
  () => import("./components/SpeakingJournalPage"),
  "SpeakingJournalPage",
);
const ResourcesPage = named(
  "/resources",
  () => import("./components/ResourcesPage"),
  "ResourcesPage",
);
const DownloadResume = named(
  "/resume",
  () => import("./components/DownloadResume"),
  "DownloadResume",
);
const ContactPage = named(
  "/contact",
  () => import("./components/ContactPage"),
  "ContactPage",
);
const WorkPage = named(
  "/work",
  () => import("./components/WorkPage"),
  "WorkPage",
);
const AccessLogsPage = named(
  "/access-logs",
  () => import("./components/AccessLogsPage"),
  "AccessLogsPage",
);

// Case Studies
const IfsAiCaseStudy = named(
  "/work/ifs-ai",
  () => import("./components/case-studies/IfsAiCaseStudy"),
  "IfsAiCaseStudy",
);
const IfsSustainabilityCaseStudy = named(
  "/work/ifs-sustainability",
  () => import("./components/case-studies/IfsSustainabilityCaseStudy"),
  "IfsSustainabilityCaseStudy",
);
const BleepMedCaseStudy = named(
  "/work/bleep-med",
  () => import("./components/case-studies/BleepMedCaseStudy"),
  "BleepMedCaseStudy",
);
const ExpertRepublicCaseStudy = named(
  "/work/expert-republic",
  () => import("./components/case-studies/ExpertRepublicCaseStudy"),
  "ExpertRepublicCaseStudy",
);
const ExpertRepublicGuestOverview = named(
  "/work/expert-republic-guest-overview",
  () => import("./components/case-studies/ExpertRepublicGuestOverview"),
  "ExpertRepublicGuestOverview",
);
const AutoMlCaseStudy = named(
  "/work/auto-ml",
  () => import("./components/case-studies/AutoMlCaseStudy"),
  "AutoMlCaseStudy",
);
const LeadershipCaseStudy = named(
  "/work/leadership",
  () => import("./components/case-studies/LeadershipCaseStudy"),
  "LeadershipCaseStudy",
);
const AiWaysOfWorkingCaseStudy = named(
  "/work/ai-ways-of-working",
  () => import("./components/case-studies/AiWaysOfWorkingCaseStudy"),
  "AiWaysOfWorkingCaseStudy",
);
const BrpSystemsCaseStudy = named(
  "/work/brp-systems",
  () => import("./components/case-studies/BrpSystemsCaseStudy"),
  "BrpSystemsCaseStudy",
);
const SwedishFitnessGuestOverview = named(
  "/work/swedish-fitness-guest-overview",
  () => import("./components/case-studies/SwedishFitnessGuestOverview"),
  "SwedishFitnessGuestOverview",
);
const IfsSustainabilityGuestOverview = named(
  "/work/ifs-sustainability-guest-overview",
  () => import("./components/case-studies/IfsSustainabilityGuestOverview"),
  "IfsSustainabilityGuestOverview",
);
const IfsAiGuestOverview = named(
  "/work/ifs-ai-guest-overview",
  () => import("./components/case-studies/IfsAiGuestOverview"),
  "IfsAiGuestOverview",
);

// The two routes a visitor is most likely to reach from the landing page, so
// they are warmed once the browser goes idle even if no link is ever hovered —
// which covers the case a touch device gives us the least warning on. The rest
// are warmed on pointer, touch or focus intent by installRoutePrefetching.
const IDLE_PREFETCH = ["/work", "/about"];


// Measured, this fallback does render on a cold navigation — the assumption in
// routeLoading.js that startTransition always keeps the previous page mounted
// does not hold here — and when it rendered a FullscreenLoader it blacked out
// the entire viewport, navbar and all, for 830–1540ms on a throttled phone.
//
// Rendering nothing keeps the chrome and the background exactly where they
// were and lets RouteProgress carry the message. The content area is briefly
// empty instead of briefly black, and the arriving page still plays its own
// entrance on top of it, so the sequence stays a single fade rather than a
// blackout sandwiched between two.
//
// The reserved height is not cosmetic. Returning a bare `null` collapsed the
// content area to nothing, which yanked the footer up under the navbar for the
// length of the fetch and then shoved it back down — a full-page layout jump at
// both ends of the transition, which is a worse artefact than the loader this
// replaced. Holding a viewport's worth of space keeps the footer where it
// belongs and the page perfectly still until the new content fades in.
function RouteFallback() {
  return <div className="min-h-screen" aria-hidden="true" />;
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const isRouteLoading = useRouteLoading();

  useEffect(() => installRoutePrefetching(IDLE_PREFETCH), []);

  return (
    // Reduced motion is handled once, here, rather than by each of the ~30
    // components that animate. `reducedMotion="user"` makes motion drop the
    // transform and filter half of every animation for visitors who ask for it,
    // while still running opacity — so content still arrives, it just stops
    // travelling and unblurring. Without this, honouring the preference would
    // mean a useReducedMotion() call in every component, and the ones inside
    // .map() callbacks could not have one at all.
    <MotionConfig reducedMotion="user">
    <AuthProvider>
      <AnalyticsTracker />
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      {/* Shown while a route's chunk is in flight. React Router keeps the page
          you are leaving on screen for exactly this window, so this indicator
          sits on top of it rather than replacing it with a black panel — see
          RouteProgress for why that matters to how a slow navigation feels. */}
      {!isLoading && <RouteProgress active={isRouteLoading} />}
      <ScrollToTop />
      <div className="min-h-screen bg-[#020617] text-slate-50 font-sans selection:bg-violet-500/30 selection:text-violet-200 [overflow-x:clip] relative">
        {/* Global Background Effects */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-[#020617] to-[#020617]"></div>
        </div>

        {/* Content */}
        <div className="relative z-20 mt-0 pt-0">
          <Navbar />
          <PageTransition>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              {/* Main Pages */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/journal" element={<SpeakingJournalPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resume" element={<DownloadResume />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/access-logs" element={<AccessLogsPage />} />

              {/* Case Studies */}
              <Route path="/work/ifs-ai" element={<IfsAiCaseStudy />} />
              <Route
                path="/work/ifs-sustainability"
                element={<IfsSustainabilityCaseStudy />}
              />
              <Route path="/work/bleep-med" element={<BleepMedCaseStudy />} />
              <Route
                path="/work/expert-republic"
                element={<ExpertRepublicCaseStudy />}
              />
              <Route
                path="/work/expert-republic-guest-overview"
                element={<ExpertRepublicGuestOverview />}
              />
              <Route
                path="/work/swedish-fitness-guest-overview"
                element={<SwedishFitnessGuestOverview />}
              />
              <Route
                path="/work/ifs-sustainability-guest-overview"
                element={<IfsSustainabilityGuestOverview />}
              />
              <Route
                path="/work/ifs-ai-guest-overview"
                element={<IfsAiGuestOverview />}
              />
              <Route path="/work/auto-ml" element={<AutoMlCaseStudy />} />
              <Route
                path="/work/leadership"
                element={<LeadershipCaseStudy />}
              />
              <Route
                path="/work/ai-ways-of-working"
                element={<AiWaysOfWorkingCaseStudy />}
              />
              <Route
                path="/work/brp-systems"
                element={<BrpSystemsCaseStudy />}
              />
              </Routes>
            </Suspense>
          </PageTransition>
          <Footer />
        </div>
      </div>
    </AuthProvider>
    </MotionConfig>
  );
}
