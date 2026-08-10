import { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import { LoadingScreen } from "./components/LoadingScreen";
import { FullscreenLoader } from "./components/FullscreenLoader";
import { trackRouteImport, useRouteLoading } from "./lib/routeLoading";
import { AuthProvider } from "./contexts/AuthContext";
import { PageTransition } from "./components/PageTransition";

// The landing page is the entry point for almost every visitor, so it stays in
// the main bundle — code-splitting it would only add a round trip. Every other
// route is loaded on demand: previously all 20 pages (including twelve
// image-heavy case studies) shipped in a single chunk that every mobile visitor
// had to download and parse before the home page could render.
import { Home } from "./components/Home";

const named = (loader, name) =>
  lazy(() => trackRouteImport(loader).then((m) => ({ default: m[name] })));

// Pages
const AboutPage = named(() => import("./components/AboutPage"), "AboutPage");
const SpeakingJournalPage = named(
  () => import("./components/SpeakingJournalPage"),
  "SpeakingJournalPage",
);
const ResourcesPage = named(
  () => import("./components/ResourcesPage"),
  "ResourcesPage",
);
const DownloadResume = named(
  () => import("./components/DownloadResume"),
  "DownloadResume",
);
const ContactPage = named(
  () => import("./components/ContactPage"),
  "ContactPage",
);
const WorkPage = named(() => import("./components/WorkPage"), "WorkPage");
const AccessLogsPage = named(
  () => import("./components/AccessLogsPage"),
  "AccessLogsPage",
);

// Case Studies
const IfsAiCaseStudy = named(
  () => import("./components/case-studies/IfsAiCaseStudy"),
  "IfsAiCaseStudy",
);
const IfsSustainabilityCaseStudy = named(
  () => import("./components/case-studies/IfsSustainabilityCaseStudy"),
  "IfsSustainabilityCaseStudy",
);
const BleepMedCaseStudy = named(
  () => import("./components/case-studies/BleepMedCaseStudy"),
  "BleepMedCaseStudy",
);
const ExpertRepublicCaseStudy = named(
  () => import("./components/case-studies/ExpertRepublicCaseStudy"),
  "ExpertRepublicCaseStudy",
);
const ExpertRepublicGuestOverview = named(
  () => import("./components/case-studies/ExpertRepublicGuestOverview"),
  "ExpertRepublicGuestOverview",
);
const AutoMlCaseStudy = named(
  () => import("./components/case-studies/AutoMlCaseStudy"),
  "AutoMlCaseStudy",
);
const LeadershipCaseStudy = named(
  () => import("./components/case-studies/LeadershipCaseStudy"),
  "LeadershipCaseStudy",
);
const AiWaysOfWorkingCaseStudy = named(
  () => import("./components/case-studies/AiWaysOfWorkingCaseStudy"),
  "AiWaysOfWorkingCaseStudy",
);
const BrpSystemsCaseStudy = named(
  () => import("./components/case-studies/BrpSystemsCaseStudy"),
  "BrpSystemsCaseStudy",
);
const SwedishFitnessGuestOverview = named(
  () => import("./components/case-studies/SwedishFitnessGuestOverview"),
  "SwedishFitnessGuestOverview",
);
const IfsSustainabilityGuestOverview = named(
  () => import("./components/case-studies/IfsSustainabilityGuestOverview"),
  "IfsSustainabilityGuestOverview",
);
const IfsAiGuestOverview = named(
  () => import("./components/case-studies/IfsAiGuestOverview"),
  "IfsAiGuestOverview",
);

// Shown while a route's chunk is being fetched — "View All Projects",
// "Invite me to Speak" and every other cross-page link land here. The delay
// means an already-cached route navigates with no spinner at all, while a
// genuine fetch shows the same loader as the initial splash.
const ROUTE_LOADER_DELAY_MS = 150;

function RouteFallback() {
  return <FullscreenLoader delay={ROUTE_LOADER_DELAY_MS} />;
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const isRouteLoading = useRouteLoading();

  useEffect(() => {
    // You can handle side-effects on mount if needed
  }, []);

  return (
    <AuthProvider>
      <AnalyticsTracker />
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      {/* Shown while a route's chunk is in flight. The splash covers the
          first load, so this only needs to cover navigations after it. */}
      {!isLoading && isRouteLoading && (
        <FullscreenLoader delay={ROUTE_LOADER_DELAY_MS} />
      )}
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
  );
}
