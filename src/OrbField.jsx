// OrbField.jsx
// The quiet, static version of the Home route's "dimensional glowing orb"
// visual language (see HomeOrbBackground.jsx / orbTheme.js), used on every
// other page. Home keeps the interactive physics canvas as its showcase;
// here the orbs simply stay put — a few soft points of light in the page's
// empty margins, so they add depth without pulling focus from the content.
//
// Placement comes from orbLayouts.js. Every orb is kept fully on screen
// (no half-circles clipped at the viewport edge) and below the navbar.
// On phones only the orbs with a `phone` position are shown, at that
// position — there's no side margin on a phone, so they sit just above or
// below the page's card instead.
import React from "react";
import { ORB_PALETTE } from "./orbTheme";

// Farther (smaller) orbs are a little dimmer, nearer (larger) ones brighter.
const DEPTH_OPACITY = { small: 0.38, medium: 0.48, large: 0.56 };

export default function OrbField({ orbs }) {
  if (!orbs || orbs.length === 0) return null;

  return (
    <div className="orbf-field" aria-hidden="true">
      {orbs.map((orb, i) => {
        const base = ORB_PALETTE[orb.colorIndex ?? 0];
        return (
          <span
            key={i}
            className={`orbf-orb${orb.phone ? " orbf-orb--phone" : ""}`}
            style={{
              "--top": orb.top,
              "--left": orb.left,
              "--size": orb.size,
              "--top-sm": orb.phone?.top,
              "--left-sm": orb.phone?.left,
              "--size-sm": orb.phone?.size,
              "--orb-mid": base.replace("1)", "0.55)"),
              "--orb-edge": base.replace("1)", "0.2)"),
              "--orb-glow": base.replace("1)", "0.16)"),
              "--orb-opacity": DEPTH_OPACITY[orb.depth || "medium"],
            }}
          >
            <span className="orbf-glow" />
            <span className="orbf-ball" />
          </span>
        );
      })}

      <style>{`
        .orbf-field {
          position: fixed;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
        }

        .orbf-orb {
          position: absolute;
          top: var(--top);
          left: var(--left);
          width: var(--size);
          height: var(--size);
          transform: translate(-50%, -50%);
        }

        .orbf-glow,
        .orbf-ball {
          position: absolute;
          inset: 0;
          border-radius: 50%;
        }

        .orbf-glow {
          transform: scale(1.9);
          background: radial-gradient(circle, var(--orb-glow) 0%, rgba(0,0,0,0) 70%);
          filter: blur(6px);
          opacity: 0.55;
        }

        .orbf-ball {
          background: radial-gradient(circle at 34% 30%, rgba(255,255,255,0.8) 0%, var(--orb-mid) 42%, var(--orb-edge) 100%);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12), 0 0 16px rgba(255,255,255,0.06);
          opacity: var(--orb-opacity, 0.48);
        }

        /* Phones: only the orbs that have a phone position, placed there. */
        @media (max-width: 640px) {
          .orbf-orb {
            display: none;
          }
          .orbf-orb--phone {
            display: block;
            top: var(--top-sm);
            left: var(--left-sm);
            width: var(--size-sm, 36px);
            height: var(--size-sm, 36px);
          }
        }
      `}</style>
    </div>
  );
}
