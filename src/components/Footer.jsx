import { memo, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { Github, Linkedin, Mail, Instagram } from "lucide-react";

// Medium icon — the three-ellipse wordmark
const Medium = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="6.77" cy="12" rx="6.77" ry="6.82" />
    <ellipse cx="17.58" cy="12" rx="3.39" ry="6.42" />
    <ellipse cx="22.81" cy="12" rx="1.19" ry="5.75" />
  </svg>
);

// Behance icon — the "Bē" wordmark
const Behance = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M0 5.2H6.3C8.6 5.2 10 6.4 10 8.5c0 1.3-.6 2.2-1.7 2.7 1.6.5 2.6 1.7 2.6 3.5 0 2.6-1.8 4.1-4.5 4.1H0Zm3 2.5v2.4h2.9c.9 0 1.5-.4 1.5-1.2S6.9 7.7 6 7.7Zm0 5.9v2.8h3.2c1 0 1.7-.4 1.7-1.4s-.6-1.4-1.7-1.4Z"
    />
    <path d="M14.2 5.6h8.6v1.9h-8.6z" />
    <path
      fillRule="evenodd"
      d="M18.5 8.6c-3.2 0-5.6 2.3-5.6 5.3 0 3.1 2.3 5.3 5.7 5.3 2.4 0 4.2-1.1 4.9-3H21c-.4.7-1.3 1.1-2.3 1.1-1.6 0-2.7-.9-2.9-2.4h8c.1-.4.1-.7.1-1 0-3-2.3-5.3-5.4-5.3Zm-2.6 4.3h5.2c-.3-1.4-1.3-2.3-2.6-2.3s-2.3.9-2.6 2.3Z"
    />
  </svg>
);

const CURRENT_YEAR = new Date().getFullYear();

const QUICK_LINKS = [
  { name: "Home", href: "/" },
  { name: "Work", href: "/work" },
  { name: "Speaking", href: "/journal" },
  { name: "About", href: "/about" },
  { name: "Resources", href: "/resources" },
  { name: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    icon: Linkedin,
    href: "https://www.linkedin.com/in/oshadhi-vanodhya/",
  },
  {
    name: "Instagram",
    icon: Instagram,
    href: "https://www.instagram.com/oshadhi.ux/",
  },
  { name: "Medium", icon: Medium, href: "https://medium.com/@vanodhyaoshadhi" },
  {
    name: "Behance",
    icon: Behance,
    href: "https://www.behance.net/vanodhyaoshadhi",
  },
  { name: "GitHub", icon: Github, href: "https://github.com/oshadhi-vanodhya" },
];

// Smooth scroll for Home
const handleSmoothScroll = () => {
  if (window.location.pathname === "/") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

export const Footer = memo(() => {
  const location = useLocation();

  return (
    <footer className="bg-[#020617] border-t border-white/5 pt-20 pb-8 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <span className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-inner shadow-white/20">
                O
              </span>
              <h2 className="text-2xl font-serif italic text-white tracking-wide">
                Oshadhi Vanodhya
              </h2>
            </div>

            <p className="text-slate-400 text-base leading-relaxed max-w-sm">
              Senior product designer specializing in complex systems, AI
              interfaces, and enterprise UX. Crafting clarity from chaos through
              thoughtful, human-centered design.
            </p>

            <a
              href="mailto:oshadhi.ux@gmail.com"
              data-slot="button"
              className="inline-flex items-center w-fit justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive rounded-full bg-violet-600 text-white hover:bg-violet-700 px-6 h-11 shadow-[0_0_20px_-5px_rgba(124,58,237,0.5)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-mail h-4 w-4"
              >
                <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>
              oshadhi.ux@gmail.com
            </a>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-medium mb-6 uppercase tracking-wider text-sm opacity-80">
              Explore
            </h3>
            <ul className="space-y-4">
              {QUICK_LINKS.map((link) => (
                <li key={link.name}>
                  {link.name === "Home" && location.pathname === "/" ? (
                    <button
                      onClick={handleSmoothScroll}
                      className="inline-block py-1.5 text-slate-400 hover:text-violet-400 transition-colors"
                    >
                      {link.name}
                    </button>
                  ) : (
                    <Link
                      to={link.href}
                      className="inline-block py-1.5 text-slate-400 hover:text-violet-400 transition-colors"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-medium mb-6 uppercase tracking-wider text-sm opacity-80">
              Connect
            </h3>
            <ul className="space-y-4">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-slate-400 hover:text-violet-400 transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      {social.name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500 font-light">
          <p className="text-[rgb(156,169,186)]">
            &copy; {CURRENT_YEAR} Oshadhi Vanodhya. Built with ♥️ by Oshi
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <span
              className="flex items-center gap-1.5 text-[rgb(156,168,186)] text-[13px]"
              title="Web Content Accessibility Guidelines 2.1 AA Compliant"
            >
              <span className="h-2 w-2 rounded-full bg-yellow-500/80 text-[rgb(186,179,156)]"></span>
              WCAG 2.1 AA Accessible
            </span>
            <a
              href="#"
              className="inline-block py-1.5 hover:text-violet-400 transition-colors text-[rgb(156,169,186)]"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});
