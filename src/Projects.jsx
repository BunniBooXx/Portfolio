import React, { useEffect, useRef } from "react";
import OrbField from "./OrbField";
import { PROJECTS_ORBS } from "./orbLayouts";

// Curated set — three projects. Row order on laptop/desktop is
// Bunny Bubble Nails · Gentle Sprout (featured, center) · Pretty Links;
// on tablets/phones CSS moves Gentle Sprout first. Descriptions, stacks
// and links are the real ones for each project (links verified against
// each project's own site); nothing here is invented. Images are
// screenshots of each live project in public/projects/ (one file each,
// used once).
const FEATURED = {
  title: "Gentle Sprout",
  subtitle: "AI-Powered Wellness Application",
  description:
    "An AI wellness companion with voice chat, hybrid retrieval, and interactive DBT exercises.",
  tags: ["React Native", "Django", "Gemini 2.5 Flash", "Hybrid RAG"],
  featured: true,
  accent: "sage",
  image: "/projects/gentle-sprout.webp",
  imageAlt: "Gentle Sprout home screen with Get Started and Worksheets options",
  imageSize: [800, 500],
  links: [{ label: "Visit Gentle Sprout", href: "https://gentle-sprout.com/", primary: true }],
};

const PROJECTS = [
  {
    title: "Bunny Bubble Nails",
    subtitle: "Full-Stack E-Commerce Platform",
    description:
      "A full-stack press-on nail storefront with customer accounts and a responsive shopping experience.",
    // Verified against the live site: React frontend, separate Flask API,
    // Firebase Authentication + Cloud Firestore.
    tags: ["React", "Flask", "Firebase Auth", "Cloud Firestore"],
    accent: "rose",
    image: "/projects/bunny-bubble-nails.webp",
    imageAlt: "Bunny Bubble Nails homepage with a Handcrafted press-on nails hero and a tray of pink press-on nails",
    // 16:9 screenshot in the shared 16:10 frame: shown whole (contain);
    // the thin bands above/below use the screenshot's own header and
    // footer pinks so they read as part of the page.
    imageSize: [1600, 902],
    imageFit: { top: "#FCE2E6", bottom: "#F6D3DA" },
    links: [{ label: "View Showcase Site", href: "https://nail-shop.onrender.com/", primary: true }],
  },
  {
    title: "Pretty Links",
    subtitle: "Chrome Bookmark Management Extension",
    description:
      "A Chrome extension that organizes saved pages into illustrated folders.",
    tags: ["Browser API", "JavaScript", "Local Storage", "Bookmarks"],
    accent: "peach",
    image: "/projects/pretty-links.webp",
    imageAlt: "Pretty Links extension popup showing illustrated bookmark folders and a Save current page button",
    // The project site links on to the Chrome Web Store listing.
    links: [{ label: "Visit Pretty Links", href: "https://pretty-links.netlify.app/", primary: true }],
  },
];

// Each project is a small lit "stage" in its own brand color (taken from
// its screenshot), with its details set beneath it rather than boxed in.
// On laptop/desktop the six parts of every project (stage, title,
// subtitle, description, stack, link) share rows via CSS subgrid, so they
// line up across the row even though the featured stage is taller.
// On phones the projects become one-per-screen slides (featured first);
// each slide but the last ends with a "Next project" prompt.
const PHONE_SLIDES = "(max-width: 559px)";

function ProjectCard({ project, next, onNext }) {
  const link = project.links[0];
  return (
    <article
      id={`project-${project.accent}`}
      className={`pj pj--${project.accent}${project.featured ? " pj--featured" : ""}`}
      aria-labelledby={`pj-${project.accent}-title`}
    >
      <div className="pj-stage">
        {/* The screenshot opens the live site too. It duplicates the Visit
            button below, so it's skipped by keyboard and screen readers
            (one link per project for them) and is just a bigger click
            target for pointer and touch users. */}
        <a
          className={`pj-shot${project.imageFit ? " pj-shot--contain" : ""}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          style={
            project.imageFit
              ? { "--pj-shot-top": project.imageFit.top, "--pj-shot-bottom": project.imageFit.bottom }
              : undefined
          }
        >
          <img
            src={project.image}
            alt={project.imageAlt}
            width={project.imageSize?.[0] ?? 1280}
            height={project.imageSize?.[1] ?? 800}
            loading={project.featured ? "eager" : "lazy"}
            fetchpriority={project.featured ? "high" : undefined}
            decoding="async"
          />
          <span className="pj-shotHint">
            Open site <span aria-hidden="true">↗</span>
          </span>
        </a>
        {project.featured && <p className="pj-featuredTag">Featured project</p>}
      </div>

      <h2 className="pj-title" id={`pj-${project.accent}-title`} tabIndex={-1}>{project.title}</h2>
      <p className="pj-subtitle">{project.subtitle}</p>
      <p className="pj-desc">{project.description}</p>
      <ul className="pj-stack" aria-label={`${project.title} technologies`}>
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <a className="pj-visit" href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
        <span className="pj-srOnly"> (opens in a new tab)</span>
        <span className="pj-visit-arrow" aria-hidden="true">↗</span>
      </a>
      {next && (
        <button
          type="button"
          className="pj-next"
          onClick={() => onNext(next)}
          aria-label={`Next project: ${next.title}`}
        >
          <span className="pj-next-label">Next project</span>
          <svg className="pj-next-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9.5l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </article>
  );
}

export default function Projects() {
  const pageRef = useRef(null);
  // Phone slide order: featured first, then the others.
  const slides = [FEATURED, PROJECTS[0], PROJECTS[1]];
  const nextOf = (p) => slides[slides.indexOf(p) + 1] || null;

  // Phones: size each project to one screen of the scroll area (the space
  // under the navbar); the first screen also holds the heading. Measured,
  // because the navbar height varies with the device.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;
    const mq = window.matchMedia(PHONE_SLIDES);
    const scroller = () => {
      const content = document.querySelector(".app-content");
      if (content && /(auto|scroll)/.test(getComputedStyle(content).overflowY)) return content;
      return document.querySelector(".app-main");
    };
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const sc = scroller();
        if (!mq.matches || !sc) {
          ["--pj-slide-h", "--pj-first-h", "--pj-lead"].forEach((v) => page.style.removeProperty(v));
          return;
        }
        const h = sc.clientHeight;
        const first = page.querySelector(".pj--featured");
        const hero = page.querySelector(".projects-hero");
        if (!first || !hero) return;
        // First screen = heading + featured project, centered together,
        // with the "Next project" prompt at the bottom. --pj-lead is the
        // space above the heading; the same space is left above the prompt.
        const lead = parseFloat(getComputedStyle(hero).marginTop) || 0;
        const offset = first.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - lead;
        const stage = first.querySelector(".pj-stage").getBoundingClientRect();
        const visit = first.querySelector(".pj-visit").getBoundingClientRect();
        const next = first.querySelector(".pj-next");
        const padB = parseFloat(getComputedStyle(first).paddingBottom) || 0;
        const free = h - offset - (visit.bottom - stage.top) - (next ? next.offsetHeight : 0) - padB;
        const newLead = Math.max(0, Math.floor(free / 2));
        page.style.setProperty("--pj-slide-h", `${h}px`);
        page.style.setProperty("--pj-lead", `${newLead}px`);
        page.style.setProperty("--pj-first-h", `${Math.max(h - offset - newLead, 0)}px`);
      });
    };
    update();
    const sc = scroller();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro && sc) ro.observe(sc);
    mq.addEventListener?.("change", update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      ro?.disconnect();
      mq.removeEventListener?.("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // "Next project": glide to the next slide and move keyboard/screen-reader
  // focus to its title.
  const goTo = (project) => {
    const el = document.getElementById(`project-${project.accent}`);
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    el.querySelector(".pj-title")?.focus({ preventScroll: true });
  };

  return (
    <section className="projects-page" aria-label="Selected work" ref={pageRef}>
      <div className="projects-bg"      aria-hidden="true" />
      <div className="projects-texture" aria-hidden="true" />
      <div className="projects-glow projects-glow-left"  aria-hidden="true" />
      <div className="projects-glow projects-glow-right" aria-hidden="true" />
      <OrbField orbs={PROJECTS_ORBS} />

      <div className="projects-center">
        <div className="projects-shell">
          <header className="projects-hero">
            <h1 className="projects-title">Selected Work</h1>
          </header>

          <div className="projects-grid">
            {/* Source order = the desktop row (and keyboard order there). */}
            {[PROJECTS[0], FEATURED, PROJECTS[1]].map((project) => (
              <ProjectCard key={project.title} project={project} next={nextOf(project)} onNext={goTo} />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .projects-page,
        .projects-page *,
        .projects-page *::before,
        .projects-page *::after {
          box-sizing: border-box;
        }

        /* Projects page base — natural flow, same contract every other
           route uses (App.css owns viewport height/scrolling; this page
           is sized by its own content). */
        .projects-page {
          position: relative;
          width: 100%;
          height: auto;
          overflow: visible;
          display: block;
          color: var(--color-text-primary);
          isolation: isolate;
        }

        /* Horizontal padding is 0 — the shared .app-content gutter
           (App.css) already supplies it. Vertical padding mirrors About
           Me's .am-center exactly (same token and breakpoints), so the
           space under the navbar is identical on both pages. */
        .projects-center {
          position: relative;
          z-index: 2;
          width: 100%;
          height: auto;
          max-height: none;
          overflow: visible;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: clamp(12px, 2.6vh, 22px) 0;
        }

        @media (max-width: 900px) {
          .projects-center {
            padding: 14px 0;
          }
        }

        @media (max-width: 420px) {
          .projects-center {
            padding: 12px 0;
          }
        }

        /* Same content container as About Me's .am-card —
           min(1100px, 100%) inside the shared page gutter — so the grid's
           outer edges line up with About's card at every width. */
        .projects-shell {
          width: 100%;
          max-width: 1100px;
          margin: 0 auto;
          height: auto;
          max-height: none;
          overflow: visible;
          flex: none;
        }

        /* Fixed to the viewport (not .projects-page's own box) so the
           route background spans the full screen — continuing behind the
           navbar and footer instead of being clipped to the space between
           them. Stacking is unaffected: .projects-page's isolation:isolate
           keeps these layers under the navbar (z-index:1000) and footer
           (z-index:1) at the root stacking context regardless. */
        .projects-bg,
        .projects-texture,
        .projects-glow {
          position: fixed;
          inset: 0;
          pointer-events: none;
        }

        .projects-bg {
          z-index: 0;
          /* The top-left highlight formerly here (radial-gradient at
             16% 8%) read fine when this layer was clipped to the content
             box below the navbar, but now that the background is fixed
             to the viewport (see .projects-bg/.projects-texture/.projects-glow
             above) that same 8%-from-top anchor sits behind/above the
             navbar itself, showing up as a bright top-edge flare. Removed;
             the lower-right highlight and base gradient are unchanged. */
          background:
            radial-gradient(920px 560px at 86% 86%, rgba(var(--color-ice-rgb),0.05) 0%, rgba(var(--color-ice-rgb),0) 62%),
            linear-gradient(135deg, var(--color-surface-glass) 0%, var(--color-bg-page) 50%, var(--color-surface-recessed) 100%);
        }

        .projects-texture {
          z-index: 1;
          opacity: 0.5;
          background-image:
            radial-gradient(circle at 20% 22%, rgba(255,255,255,0.035) 0 1px, transparent 2px),
            radial-gradient(circle at 70% 28%, rgba(255,255,255,0.03) 0 1px, transparent 2px),
            radial-gradient(circle at 42% 72%, rgba(255,255,255,0.028) 0 1px, transparent 2px),
            radial-gradient(circle at 84% 80%, rgba(255,255,255,0.03) 0 1px, transparent 2px);
          background-size: 260px 260px;
        }

        .projects-glow {
          z-index: 0;
          border-radius: 50%;
          filter: blur(24px);
          opacity: 0.72;
        }
        .projects-glow-left {
          inset: auto;
          width: 260px; height: 260px;
          top: -72px; left: -78px;
          background: radial-gradient(circle, rgba(var(--color-glow-silver-rgb),0.40) 0%, rgba(var(--color-glow-silver-rgb),0) 68%);
        }
        .projects-glow-right {
          inset: auto;
          width: 320px; height: 320px;
          right: -110px; bottom: -42px;
          background: radial-gradient(circle, rgba(var(--color-glow-white-rgb),0.30) 0%, rgba(var(--color-glow-white-rgb),0) 68%);
        }

        .projects-shell {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .projects-hero {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          /* .projects-shell's gap owns the space under the heading. */
          margin-bottom: 0;
        }



        /* Same serif as the name on the Home page, so the two pages feel
           like one publication. */
        .projects-title {
          margin: 0;
          font-family: "Source Serif 4", Georgia, serif;
          font-weight: 500;
          font-size: clamp(2rem, 1.45rem + 2.2vw, 3.1rem);
          line-height: 1.05;
          letter-spacing: -0.015em;
          color: var(--color-text-primary);
          text-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
        }

        /* ===== Selected Work: three lit stages =====
           Each project brings its own light: rose (Bunny Bubble Nails),
           sage (Gentle Sprout, featured), peach (Pretty Links) — the
           dominant colors of each product's own screenshot. Everything
           else stays in the site's graphite + white. */
        .projects-shell {
          --pj-gap: clamp(18px, 2vw, 28px);
          gap: clamp(18px, 2.4vh, 28px);
        }

        .pj--rose  { --pj-rgb: 231, 163, 180; }
        .pj--sage  { --pj-rgb: 169, 199, 164; }
        .pj--peach { --pj-rgb: 242, 182, 156; }

        .pj {
          position: relative;
          min-width: 0;
          display: flex;
          flex-direction: column;
          font-family: Nunito, ui-sans-serif, system-ui;
          color: var(--color-text-primary);
        }

        /* The stage: a dark plinth lit from above in the project's color. */
        .pj-stage {
          position: relative;
          padding: clamp(10px, 1.1vw, 14px);
          border-radius: 20px;
          border: 1px solid rgba(var(--pj-rgb), 0.38);
          background:
            linear-gradient(180deg, rgba(var(--pj-rgb), 0.3), rgba(var(--pj-rgb), 0.12)),
            rgba(var(--color-surface-recessed-rgb), 0.96);
          box-shadow:
            0 24px 48px rgba(0, 0, 0, 0.45),
            0 0 44px rgba(var(--pj-rgb), 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.1);
          transition: border-color 220ms ease, box-shadow 220ms ease;
        }

        /* The screenshot, whole, at its own 16:10 shape. */
        .pj-shot {
          position: relative;
          aspect-ratio: 16 / 10;
          overflow: hidden;
          border-radius: 10px;
          background: rgba(var(--color-surface-recessed-rgb), 0.8);
          box-shadow:
            0 14px 30px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(255, 255, 255, 0.07);
          transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        a.pj-shot {
          display: block;
          cursor: pointer;
          text-decoration: none;
          -webkit-tap-highlight-color: transparent;
        }
        /* "Open site ↗" chip — appears on hover so the image reads as a link. */
        .pj-shotHint {
          position: absolute;
          right: 10px;
          bottom: 10px;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(12, 13, 16, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #fff;
          font-family: Nunito, ui-sans-serif, system-ui;
          font-size: 0.78rem;
          font-weight: 800;
          line-height: 1.2;
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 200ms ease, transform 200ms ease;
          pointer-events: none;
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
        }
        @media (hover: hover) {
          .pj-shot:hover .pj-shotHint {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .pj-featuredTag {
          pointer-events: none;
        }
        .pj-shot img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }
        /* A screenshot whose shape differs from the frame is shown whole
           (no crop, no stretch), centered on its own edge colors. */
        .pj-shot--contain {
          background: linear-gradient(to bottom, var(--pj-shot-top) 0 50%, var(--pj-shot-bottom) 50% 100%);
        }
        .pj-shot--contain img {
          object-fit: contain;
        }

        /* Hover/focus: the piece lifts toward you and its light comes up.
           Hover only on devices that can hover, so a tap on a phone doesn't
           leave a card stuck in its lifted state; keyboard focus always. */
        .pj:focus-within .pj-stage {
          border-color: rgba(var(--pj-rgb), 0.6);
          box-shadow:
            0 28px 56px rgba(0, 0, 0, 0.5),
            0 0 56px rgba(var(--pj-rgb), 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.12);
        }
        .pj:focus-within .pj-shot {
          transform: translateY(-4px);
        }

        /* Featured: a taller, brighter stage that rises above the others. */
        .pj--featured .pj-stage {
          border-color: rgba(var(--pj-rgb), 0.7);
          background:
            linear-gradient(180deg, rgba(var(--pj-rgb), 0.42), rgba(var(--pj-rgb), 0.18)),
            rgba(var(--color-surface-recessed-rgb), 0.96);
          box-shadow:
            0 28px 60px rgba(0, 0, 0, 0.5),
            0 0 70px rgba(var(--pj-rgb), 0.24),
            inset 0 1px 0 rgba(255, 255, 255, 0.14);
        }
        .pj--featured:focus-within .pj-stage {
          border-color: rgba(var(--pj-rgb), 0.9);
          box-shadow:
            0 30px 64px rgba(0, 0, 0, 0.55),
            0 0 84px rgba(var(--pj-rgb), 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }
        @media (hover: hover) {
          .pj:hover .pj-stage {
            border-color: rgba(var(--pj-rgb), 0.6);
            box-shadow:
              0 28px 56px rgba(0, 0, 0, 0.5),
              0 0 56px rgba(var(--pj-rgb), 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.12);
          }
          .pj:hover .pj-shot {
            transform: translateY(-4px);
          }
          .pj--featured:hover .pj-stage {
            border-color: rgba(var(--pj-rgb), 0.9);
            box-shadow:
              0 30px 64px rgba(0, 0, 0, 0.55),
              0 0 84px rgba(var(--pj-rgb), 0.32),
              inset 0 1px 0 rgba(255, 255, 255, 0.16);
          }
          .pj-visit:hover {
            filter: brightness(1.06);
            box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4), 0 0 0 4px rgba(var(--pj-rgb), 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.5);
          }
          .pj-visit:hover .pj-visit-arrow {
            transform: translate(2px, -2px);
          }
        }

        .pj-featuredTag {
          position: absolute;
          top: calc(clamp(10px, 1.1vw, 14px) + 10px);
          left: calc(clamp(10px, 1.1vw, 14px) + 10px);
          z-index: 1;
          margin: 0;
          padding: 4px 11px;
          border-radius: 999px;
          background: rgba(var(--color-surface-recessed-rgb), 0.88);
          border: 1px solid rgba(var(--pj-rgb), 0.55);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.02em;
          color: rgb(var(--pj-rgb));
        }

        /* Details, set beneath the stage — no box around them. */
        .pj-title {
          margin: 18px 4px 0;
          font-family: "Source Serif 4", Georgia, serif;
          font-weight: 500;
          font-size: clamp(1.35rem, 1.05rem + 0.6vw, 1.6rem);
          line-height: 1.15;
          letter-spacing: -0.005em;
        }
        .pj-subtitle {
          margin: 4px 4px 0;
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.01em;
          color: rgb(var(--pj-rgb));
        }
        .pj-desc {
          margin: 10px 4px 0;
          max-width: 46ch;
          font-size: 0.92rem;
          font-weight: 600;
          line-height: 1.55;
          color: rgba(var(--color-text-primary-rgb), 0.78);
        }
        .pj-stack {
          display: flex;
          flex-wrap: wrap;
          gap: 2px 14px;
          margin: 12px 4px 0;
          padding: 0;
          list-style: none;
          font-size: 0.76rem;
          font-weight: 700;
          color: rgba(var(--color-text-primary-rgb), 0.6);
        }

        /* The project's own link, in the project's own color. */
        .pj-visit {
          align-self: flex-start;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 44px;
          margin: 16px 4px 0;
          padding: 10px 18px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          background: rgb(var(--pj-rgb));
          color: #17181c;
          font-size: 0.86rem;
          font-weight: 900;
          letter-spacing: 0.01em;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45);
          transition: box-shadow 180ms ease, filter 180ms ease;
        }
        .pj-visit-arrow {
          display: inline-block;
          transition: transform 180ms ease;
        }
        .pj-visit:focus-visible .pj-visit-arrow {
          transform: translate(2px, -2px);
        }

        /* "Next project" prompt — phones only (see the slides block below). */
        .pj-next {
          display: none;
          align-self: center;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          min-height: 44px;
          min-width: 44px;
          margin: 0;
          padding: 6px 14px 2px;
          border: 0;
          border-radius: 14px;
          background: transparent;
          color: rgba(var(--color-text-primary-rgb), 0.7);
          font-family: inherit;
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.02em;
          cursor: pointer;
        }
        .pj-next-icon {
          width: 26px;
          height: 26px;
          color: rgb(var(--pj-rgb));
          animation: pjNextNudge 1.8s ease-in-out 4;
        }
        @keyframes pjNextNudge {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(5px); }
        }
        .pj-title:focus { outline: none; }
        .pj-title:focus-visible { outline: 2px solid rgb(var(--pj-rgb)); outline-offset: 4px; border-radius: 4px; }

        .pj-srOnly {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
          border: 0;
        }

        /* --- Grid ---
           Phones (<560px): one column, screenshot above details.
           Large phones / small tablets (560-719px) and landscape phones:
           one column of compact rows, screenshot beside details.
           Tablets (720-999px): 2 + 1 with the third centered, every
           project the same size, links pinned to the bottom.
           Laptop/desktop and landscape tablets (1000px+): one row,
           featured in the wider center column, parts aligned across it.
           Gentle Sprout (featured) leads everywhere but the row. */
        .projects-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: clamp(36px, 5vw, 48px) var(--pj-gap);
        }
        .projects-grid > .pj--featured {
          order: -1;
        }
        @media (min-width: 720px) {
          .projects-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            grid-auto-rows: 1fr;
          }
          .projects-grid > .pj {
            grid-column: span 2;
          }
          .projects-grid > .pj:last-child:nth-child(odd) {
            grid-column: 2 / span 2;
          }
          .pj-visit {
            margin-top: auto;
          }
          .pj-stack {
            margin-bottom: 16px;
          }
        }
        @media (min-width: 560px) and (max-width: 719px),
               (max-width: 999px) and (max-height: 520px) and (orientation: landscape) {
          .projects-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-auto-rows: auto;
            gap: 28px;
          }
          .projects-grid > .pj,
          .projects-grid > .pj:last-child:nth-child(odd) {
            grid-column: auto;
            display: grid;
            grid-template-columns: minmax(0, 0.95fr) minmax(0, 1fr);
            grid-template-rows: repeat(5, auto);
            align-content: center;
            column-gap: clamp(16px, 3vw, 26px);
          }
          .pj-stage {
            grid-column: 1;
            grid-row: 1 / 6;
            align-self: center;
          }
          .pj > :not(.pj-stage) {
            grid-column: 2;
          }
          .pj-title { margin-top: 0; }
          .pj-desc { margin-top: 6px; }
          .pj-stack { margin-bottom: 0; }
          .pj-visit { margin-top: 12px; justify-self: start; }
        }
        /* Landscape phones: a smaller heading leaves room for the work. */
        @media (max-width: 999px) and (max-height: 520px) and (orientation: landscape) {
          .projects-shell { gap: 12px; }
          .projects-title { font-size: 1.75rem; }
        }

        @media (min-width: 1000px) {
          .projects-grid {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.16fr) minmax(0, 1fr);
            grid-template-rows: auto auto auto auto 1fr auto;
            grid-auto-rows: auto;
            row-gap: 0;
          }
          .projects-grid > .pj,
          .projects-grid > .pj:last-child:nth-child(odd) {
            grid-column: auto;
            grid-row: 1 / span 6;
            display: grid;
            grid-template-rows: subgrid;
          }
          .projects-grid > .pj--featured {
            order: 0;
          }
          /* In the row, the featured stage is a little deeper too. */
          .pj--featured .pj-stage {
            padding: clamp(14px, 1.5vw, 20px);
          }
          .pj-featuredTag {
            top: calc(clamp(14px, 1.5vw, 20px) + 10px);
            left: calc(clamp(14px, 1.5vw, 20px) + 10px);
          }
          /* Shorter stages sit on the same baseline as the featured one,
             so it rises above them and every title starts level. */
          .pj-stage {
            align-self: end;
          }
          .pj-stack {
            align-self: start;
            margin-bottom: 0;
          }
          .pj-visit {
            align-self: start;
            justify-self: start;
            margin-top: 16px;
          }
        }

        /* Short laptop windows: tighten vertical rhythm only. */
        @media (min-width: 1000px) and (max-height: 760px) {
          .projects-shell { gap: 14px; }
          .projects-title { font-size: 2.2rem; }
          .pj-title { margin-top: 14px; }
          .pj-desc { margin-top: 8px; }
          .pj-visit { margin-top: 12px; }
        }
        @media (min-width: 1000px) and (max-height: 680px) {
          .projects-center { padding: 4px 0 0; }
          .projects-title { font-size: 1.9rem; }
          .pj-stage { padding: 10px; }
          .pj--featured .pj-stage { padding: 12px; }
          .pj-visit { min-height: 40px; padding: 8px 16px; }
        }
        @media (min-width: 1000px) and (max-height: 680px) and (pointer: coarse) {
          .pj-visit { min-height: 44px; }
        }

        @media (max-width: 420px) {
          .pj-stage { border-radius: 16px; }
        }

        /* Phones: one project per screen, centered in the space under the
           navbar (heights measured in Projects()), with a "Next project"
           prompt at the bottom of each screen but the last. The scroll
           area snaps gently to each project; a project taller than the
           screen just scrolls normally (proximity, not mandatory). */
        @media (max-width: 559px) {
          .projects-grid {
            row-gap: 0;
          }
          .pj {
            min-height: var(--pj-slide-h, auto);
            padding: 12px 0 10px;
            scroll-snap-align: start;
          }
          .pj--featured {
            min-height: var(--pj-first-h, auto);
            padding-top: 0;
          }
          /* Content centered between the top of the screen and the prompt. */
          .pj > .pj-stage { margin-top: auto; }
          .pj-next {
            display: flex;
            margin-top: auto;
          }
          .pj > .pj-visit + .pj-next { margin-top: auto; }
          .pj:last-child .pj-visit,
          .pj > .pj-visit:last-child { margin-bottom: auto; }
          .projects-hero {
            margin-top: var(--pj-lead, 0px);
          }
          /* First snap point is the top of the page (not the heading), so
             the centering space above the heading is kept. */
          .projects-page {
            scroll-snap-align: start;
          }
          /* First screen: heading + featured project are centered as one
             group (spacing measured in Projects()), so the featured
             project's own content starts right under the heading. */
          .pj--featured > .pj-stage { margin-top: 0; }
          .app-content:has(.projects-page) {
            scroll-snap-type: y proximity;
          }
        }
        /* Short phones (e.g. 320x568): tighter rhythm so a slide's prompt
           stays on screen. */
        @media (max-width: 559px) and (max-height: 640px) {
          .projects-shell { gap: 8px; }
          .projects-title { font-size: 1.6rem; }
          .pj { padding-top: 8px; padding-bottom: 4px; }
          .pj--featured { padding-bottom: 0; }
          .projects-center { padding-top: 2px; }
          .pj-stage { padding: 8px; }
          .pj-title { margin-top: 10px; font-size: 1.25rem; }
          .pj-desc { margin-top: 6px; font-size: 0.86rem; line-height: 1.45; }
          .pj-stack { margin-top: 8px; }
          .pj-visit { margin-top: 10px; }
          .pj-next { padding-top: 2px; }
          .pj-next-icon { width: 22px; height: 22px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pj-stage, .pj-shot, .pj-visit, .pj-visit-arrow { transition: none !important; }
          .pj-next-icon { animation: none !important; }
          .pj:hover .pj-shot, .pj:focus-within .pj-shot { transform: none !important; }
          .pj-visit:hover .pj-visit-arrow, .pj-visit:focus-visible .pj-visit-arrow { transform: none !important; }
        }
      `}</style>
    </section>
  );
}