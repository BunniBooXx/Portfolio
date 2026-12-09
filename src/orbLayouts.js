// orbLayouts.js
// Per-page orb placements for OrbField.jsx: a few static points of light
// in each page's empty margins. `top`/`left` are percentages of the
// viewport (OrbField is position:fixed) for the orb's center; `size` is a
// clamp() so orbs scale with the screen. Positions keep every orb fully on
// screen (no clipping at the edges) and below the navbar.
//
// phone: optional { top, left, size } — the orbs shown on phones (≤640px),
// at that position. Orbs without one are hidden on phones.
//
// depth: "small" | "medium" | "large" — how bright the orb is (nearer =
// brighter). colorIndex: index into ORB_PALETTE (orbTheme.js); 5 is the
// rare icy-blue accent, used once per page at most, same as Home.

// Projects — margins around the project cards.
export const PROJECTS_ORBS = [
  { top: "20%", left: "5%",  size: "clamp(28px,4vw,64px)",  depth: "small",  colorIndex: 1 },
  { top: "28%", left: "95%", size: "clamp(34px,5vw,84px)",  depth: "medium", colorIndex: 5, phone: { top: "16%", left: "88%", size: "30px" } },
  { top: "56%", left: "3.5%",size: "clamp(24px,3vw,48px)",  depth: "small",  colorIndex: 3 },
  { top: "62%", left: "96%", size: "clamp(28px,4vw,60px)",  depth: "medium", colorIndex: 2 },
  { top: "86%", left: "6%",  size: "clamp(34px,5vw,86px)",  depth: "large",  colorIndex: 0, phone: { top: "94%", left: "12%", size: "38px" } },
  { top: "88%", left: "94%", size: "clamp(26px,3.5vw,56px)",depth: "small",  colorIndex: 4 },
];

// About — the large exterior margins around the About card.
export const ABOUT_ORBS = [
  { top: "20%", left: "6%",  size: "clamp(30px,4.5vw,70px)", depth: "small",  colorIndex: 1 },
  { top: "28%", left: "94%", size: "clamp(36px,5.5vw,90px)", depth: "medium", colorIndex: 5, phone: { top: "16%", left: "86%", size: "30px" } },
  { top: "58%", left: "4%",  size: "clamp(24px,3vw,50px)",   depth: "small",  colorIndex: 2 },
  { top: "62%", left: "96%", size: "clamp(28px,4vw,62px)",   depth: "medium", colorIndex: 0 },
  { top: "86%", left: "7%",  size: "clamp(36px,5.5vw,92px)", depth: "large",  colorIndex: 4, phone: { top: "92%", left: "14%", size: "40px" } },
  { top: "88%", left: "93%", size: "clamp(26px,3.5vw,58px)", depth: "small",  colorIndex: 3 },
];

// Resume — dark margins around the document, never behind it.
export const RESUME_ORBS = [
  { top: "20%", left: "5%",  size: "clamp(28px,4vw,62px)",   depth: "small",  colorIndex: 1, phone: { top: "17%", left: "13%", size: "28px" } },
  { top: "28%", left: "95%", size: "clamp(34px,5vw,82px)",   depth: "medium", colorIndex: 5, phone: { top: "19%", left: "87%", size: "34px" } },
  { top: "56%", left: "3.5%",size: "clamp(24px,3vw,46px)",   depth: "small",  colorIndex: 3 },
  { top: "62%", left: "96%", size: "clamp(28px,4vw,60px)",   depth: "medium", colorIndex: 2 },
  { top: "86%", left: "6%",  size: "clamp(34px,5vw,84px)",   depth: "large",  colorIndex: 0 },
  { top: "88%", left: "94%", size: "clamp(26px,3.5vw,54px)", depth: "small",  colorIndex: 4 },
];

// Contact — empty exterior space around the centered form.
export const CONTACT_ORBS = [
  { top: "20%", left: "6%",  size: "clamp(30px,4.5vw,68px)", depth: "small",  colorIndex: 1 },
  { top: "28%", left: "94%", size: "clamp(36px,5.5vw,88px)", depth: "medium", colorIndex: 5, phone: { top: "94%", left: "86%", size: "34px" } },
  { top: "58%", left: "4%",  size: "clamp(24px,3vw,50px)",   depth: "small",  colorIndex: 3 },
  { top: "62%", left: "96%", size: "clamp(28px,4vw,62px)",   depth: "medium", colorIndex: 2 },
  { top: "86%", left: "7%",  size: "clamp(34px,5vw,86px)",   depth: "large",  colorIndex: 4, phone: { top: "95%", left: "14%", size: "26px" } },
  { top: "88%", left: "93%", size: "clamp(26px,3.5vw,58px)", depth: "small",  colorIndex: 0 },
];
