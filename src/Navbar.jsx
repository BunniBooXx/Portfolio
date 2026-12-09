// Navbar.jsx — ResizeObserver fix: drawer uses opacity/visibility/translateY NOT max-height
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

// Page destinations, in display order. Shared by the desktop link row
// and the mobile drawer so the two can never drift apart.
const NAV_LINKS = [
  { to: "/projects", label: "My Work" },
  { to: "/aboutme",  label: "About Me" },
  { to: "/resume",   label: "Résumé" },
  { to: "/contact",  label: "Contact" },
];

// Desktop row: Home + the page links, spread across the bar. Whichever
// one matches the current route is drawn as the glass pill (per the nav
// sketch: the pill marks where you are, not a fixed Home badge).
const BAR_LINKS = [{ to: "/", label: "Home" }, ...NAV_LINKS];

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const burgerRef = useRef(null);
  const firstDrawerLinkRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const scrollEl = document.querySelector(".app-main");
    if (!scrollEl) return;
    const onScroll = () => setScrolled(scrollEl.scrollTop > 12);
    onScroll();
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollEl.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        // Escape is a keyboard action: hand focus back to the toggle so
        // the user isn't left on a now-hidden drawer link.
        burgerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Keyboard flow for the mobile drawer: opening moves focus to the first
  // link; closing via the toggle keeps focus on the toggle. Waits one
  // frame so the drawer is visible (and focusable) before focusing.
  useEffect(() => {
    if (mobileOpen && !wasOpenRef.current) {
      const id = requestAnimationFrame(() => firstDrawerLinkRef.current?.focus());
      wasOpenRef.current = true;
      return () => cancelAnimationFrame(id);
    }
    if (!mobileOpen) wasOpenRef.current = false;
    return undefined;
  }, [mobileOpen]);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    const appMain = document.querySelector(".app-main");
    if (mobileOpen && appMain) appMain.style.overflow = "hidden";
    else if (appMain) appMain.style.overflow = "";
    return () => { if (appMain) appMain.style.overflow = ""; };
  }, [mobileOpen]);

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <>
      <nav
        className={["lav-nav", scrolled ? "lav-nav--scrolled" : ""].filter(Boolean).join(" ")}
        aria-label="Primary navigation"
      >
        <div className="lav-pill">
          <ul className="lav-links">
            {BAR_LINKS.map((l) => {
              const active = isActive(l.to);
              return (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className={`lav-link ${l.to === "/" ? "lav-link--home" : ""} ${active ? "lav-link--active" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="lav-linkLabel">{l.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <button type="button" ref={burgerRef} className={`lav-burger ${mobileOpen ? "lav-burger--open" : ""}`}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen}
            aria-controls="lav-mobile-menu">
            <span /><span /><span />
          </button>
        </div>

        {/*
          DRAWER — THE FIX:
          max-height animation was causing ResizeObserver loop errors because
          browsers fire resize events on every interpolated max-height frame.
          
          New approach: drawer is always rendered at full natural height,
          hidden via opacity + visibility + translateY only.
          Zero layout recalculation = zero ResizeObserver noise.
        */}
        <div id="lav-mobile-menu" className={`lav-drawer ${mobileOpen ? "lav-drawer--open" : ""}`}
          aria-hidden={!mobileOpen}>
          <ul className="lav-drawerInner">
            {NAV_LINKS.map((l, i) => {
              const active = isActive(l.to);
              return (
                <li key={l.to}>
                  <Link to={l.to}
                    ref={i === 0 ? firstDrawerLinkRef : undefined}
                    className={`lav-drawerLink ${active ? "lav-drawerLink--active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    tabIndex={mobileOpen ? 0 : -1}
                    style={{ transitionDelay: mobileOpen ? `${i * 45}ms` : "0ms" }}>
                    <span>{l.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {mobileOpen && (
        <div className="lav-backdrop" aria-hidden="true" onClick={() => setMobileOpen(false)} />
      )}

      <style>{`
        .lav-nav {
          --c-border:      rgba(255,255,255,0.16);
          /* Kept tight (small blur radius) on purpose: at the pill's near-
             full-width, a wide soft blur here reads as a horizontal light
             flare/halo across the top of the page rather than a normal
             grounding shadow under the pill. */
          --c-shadow-sm:   0 3px 8px rgba(var(--color-glow-silver-rgb),0.10);
          --c-shadow-lg:   0 12px 48px rgba(var(--color-glow-silver-rgb),0.20);
          --pill-radius:   999px;
          --transition:    200ms cubic-bezier(0.34, 1.2, 0.64, 1);
          --font:          Nunito, ui-sans-serif, system-ui;
        }

        .lav-nav, .lav-nav * { box-sizing: border-box; }

        .lav-nav {
          position: relative !important;
          inset: auto !important;
          z-index: 1000;
          width: 100%;
          flex-shrink: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: var(--font);
          /* Transparent shell everywhere — matches the home route: the
             nav pill floats directly over each page's own background
             instead of sitting inside a full-width glass/solid slab. */
          background: transparent;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          border-bottom: none;
          transition: box-shadow 300ms ease;
        }

        .lav-nav--sticky   { position: sticky !important; top: 0 !important; }
        .lav-nav--home     { position: relative !important; top: auto !important; }
        .lav-nav--scrolled { box-shadow: none; }

        .lav-pill {
          position: relative; z-index: 1;
          width: min(1100px, 100%);
          /* Per the nav sketch: Home and the four page links spread evenly
             across the full bar (.lav-links grows to fill it). On mobile
             the menu button pushes itself to the far right
             (margin-left:auto on .lav-burger). */
          display: flex; align-items: center;
          justify-content: flex-start; gap: 8px;
          padding: 10px;
          background: linear-gradient(135deg, rgba(var(--color-surface-glass-rgb),0.88) 0%, rgba(var(--color-surface-glass-rgb),0.7) 50%, rgba(var(--color-surface-recessed-rgb),0.68) 100%);
          border: 1px solid var(--c-border); border-radius: var(--pill-radius);
          box-shadow: var(--c-shadow-sm), inset 0 1px 0 rgba(255,255,255,0.10), inset 0 -1px 0 rgba(0,0,0,0.3);
        }
        .lav-pill::before {
          content: ""; position: absolute; top: 0; left: 0;
          width: 40%; height: 100%; border-radius: var(--pill-radius);
          background: radial-gradient(ellipse at 0% 50%, rgba(255,255,255,0.08), transparent 70%);
          pointer-events: none;
        }

        .lav-links {
          flex: 1 1 auto; display: flex; align-items: center; justify-content: space-between;
          gap: 4px; list-style: none; margin: 0; padding: 0;
        }
        .lav-links > li { display: flex; }

        .lav-link {
          position: relative; display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: var(--pill-radius);
          border: 1px solid transparent; background: transparent;
          text-decoration: none; font-size: 0.82rem; font-weight: 800;
          color: var(--color-text-primary); cursor: pointer; white-space: nowrap; letter-spacing: 0.02em;
          font-family: var(--font);
          transition: color var(--transition), background var(--transition), border-color var(--transition), box-shadow var(--transition);
        }
        /* Minimal/editorial hover on the plain links — a slight text
           brightness lift only. Keyboard focus keeps the global
           :focus-visible ring (index.css) since no outline is
           suppressed here. */
        .lav-link:hover {
          color: var(--color-glow-white);
        }
        /* Current page = the dark glass pill (same surface the old fixed
           Home pill used). Same padding/border box as the plain links, so
           moving between pages never shifts the row. Mirrored for
           assistive tech via aria-current="page". */
        .lav-link--active {
          font-weight: 900;
          border-color: rgba(var(--color-border-rgb),0.22);
          background: rgba(var(--color-surface-recessed-rgb),0.6);
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        .lav-link--active:hover {
          color: var(--color-text-primary);
          background: rgba(var(--color-surface-recessed-rgb),0.85);
          border-color: rgba(var(--color-glow-white-rgb),0.3);
        }
        .lav-linkLabel { position: relative; line-height: 1; }

        /* Hover/keyboard-focus affordance on the plain (non-current)
           links: a thin underline that draws in from the left, so each
           link reads as clickable. The current page already has the pill. */
        .lav-link:not(.lav-link--active) .lav-linkLabel::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -5px;
          height: 1.5px;
          border-radius: 1px;
          background: currentColor;
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 220ms ease;
        }
        .lav-link:not(.lav-link--active):hover .lav-linkLabel::after,
        .lav-link:not(.lav-link--active):focus-visible .lav-linkLabel::after {
          transform: scaleX(1);
        }

        .lav-burger {
          display: none; flex-direction: column; justify-content: center; align-items: center;
          gap: 4.5px; width: 38px; height: 38px; padding: 8px; border-radius: 12px;
          border: 1px solid rgba(var(--color-border-rgb),0.28); background: rgba(var(--color-surface-recessed-rgb),0.6);
          cursor: pointer; flex-shrink: 0; margin-left: auto;
          transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
        }
        .lav-burger:hover,
        .lav-burger:focus-visible {
          background: rgba(var(--color-surface-recessed-rgb),0.85);
          border-color: rgba(var(--color-glow-white-rgb),0.3);
          box-shadow: 0 4px 14px rgba(0,0,0,0.25);
        }
        .lav-burger span {
          display: block; width: 18px; height: 1.8px; border-radius: 999px;
          background: var(--color-text-primary); transform-origin: center;
          transition: transform 260ms ease, opacity 200ms ease, width 260ms ease;
        }
        .lav-burger--open span:nth-child(1) { transform: translateY(6.3px) rotate(45deg); }
        .lav-burger--open span:nth-child(2) { opacity: 0; width: 0; }
        .lav-burger--open span:nth-child(3) { transform: translateY(-6.3px) rotate(-45deg); }

        /*
          DRAWER FIX — no max-height animation, AND no layout space when closed.
          
          Previously: display:block on mobile made the drawer take space in the
          nav's flex column even when hidden (opacity/visibility don't affect layout).
          This caused a huge blank gap below the pill.
          
          Solution: position:absolute so the drawer is taken out of flow. It
          overlays content below the nav when open, and takes zero space when closed.
        */
        .lav-drawer {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          width: 100%;
          z-index: 10;
          /* Hidden: visually gone, no interaction, no space taken */
          opacity: 0;
          visibility: hidden;
          transform: translateY(-8px);
          pointer-events: none;
          transition:
            opacity 260ms ease,
            visibility 260ms ease,
            transform 280ms cubic-bezier(0.34, 1.2, 0.64, 1);
        }
        .lav-drawer--open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          pointer-events: auto;
          /* Visibility flips on instantly when opening (the fade/slide is
             unchanged) so the first link is focusable on the very next
             frame — a transitioning hidden->visible is still "hidden" at
             t=0, which made the keyboard focus hand-off silently fail.
             Closing keeps the 260ms delay above so the fade-out shows. */
          transition:
            opacity 260ms ease,
            visibility 0s,
            transform 280ms cubic-bezier(0.34, 1.2, 0.64, 1);
        }

        .lav-drawerInner {
          list-style: none;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 10px 8px 14px;
          background: linear-gradient(180deg, rgba(var(--color-surface-glass-rgb),0.98) 0%, rgba(var(--color-surface-recessed-rgb),0.95) 100%);
          border-bottom: 1px solid rgba(var(--color-border-rgb),0.5);
          box-shadow: 0 12px 24px rgba(var(--color-glow-silver-rgb),0.12);
          border-radius: 0 0 16px 16px;
        }

        .lav-drawerLink {
          display: flex; align-items: center; gap: 12px; padding: 12px 16px;
          border-radius: 14px; text-decoration: none; font-size: 0.92rem; font-weight: 800;
          color: var(--color-text-primary); border: 1px solid transparent;
          /* Staggered slide-in driven by transitionDelay on the element */
          opacity: 0;
          transform: translateY(-6px);
          transition:
            opacity 220ms ease,
            transform 240ms cubic-bezier(0.34, 1.2, 0.64, 1),
            background var(--transition),
            border-color var(--transition),
            color var(--transition);
        }
        .lav-drawer--open .lav-drawerLink {
          opacity: 1;
          transform: translateY(0);
        }
        .lav-drawerLink:hover,
        .lav-drawerLink:focus-visible { background: rgba(var(--color-surface-recessed-rgb),0.60); border-color: rgba(var(--color-glow-white-rgb),0.25); color: var(--color-text-primary); }
        .lav-drawerLink--active { background: rgba(var(--color-surface-recessed-rgb),0.70); border-color: rgba(var(--color-border-rgb),0.30); color: var(--color-nav-active); }

        .lav-backdrop {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(var(--color-text-primary-rgb),0.25);
          backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
          animation: fadeIn 200ms ease both;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 680px) {
          /* Phones: only Home stays in the bar — always as the glass pill
             so it reads as a button — and the other pages move to the
             menu drawer. */
          .lav-links  { flex: 0 1 auto; }
          .lav-links > li:not(:first-child) { display: none; }
          .lav-link--home {
            font-weight: 900;
            border-color: rgba(var(--color-border-rgb),0.22);
            background: rgba(var(--color-surface-recessed-rgb),0.6);
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
          }
          .lav-burger { display: flex; }
          .lav-drawer { display: block; }
          .lav-nav    { padding: 0; }
        }
        @media (max-width: 420px) {
          /* Tighten padding a little so the Home pill + menu button keep
             comfortable room down to very narrow phones (320px). */
          .lav-link--home { padding: 7px 12px; }
          .lav-pill  { padding: 10px 8px; gap: 6px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lav-link, .lav-linkLabel::after,
          .lav-drawerLink, .lav-drawer, .lav-burger, .lav-burger span { transition: none; }
        }
      `}</style>
    </>
  );
}