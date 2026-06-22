"use client";

import { useState, useEffect } from "react";

/**
 * Loading screen with dimsums appearing one-by-one + animated dots.
 * - 3 dimsums pop in sequentially (scale + fade)
 * - Below: animated dots "Memproses" + "..." that cycle
 * - No progress bar
 * - Scroll lock handled by parent PersistentLoader
 */
export default function DimsumLoader({ visible = true }: { visible?: boolean }) {
  const [fadeOut, setFadeOut] = useState(false);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "transparent",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: fadeOut ? 0 : 1,
        transition: "opacity 0.6s ease-out",
        pointerEvents: fadeOut ? "none" : "auto",
      }}
    >

      {/* 3 dimsums pop-in looping, each with staggered delay (0s, 0.4s, 0.8s) */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "32px",
          position: "relative",
          zIndex: 2,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="dimsum-item"
            style={{
              width: "min(90px, 22vw)",
              height: "min(90px, 22vw)",
              // Pop-in looping infinite with staggered delay
              // Total cycle: 1.6s, delay: 0s / 0.4s / 0.8s
              animation: `dimsum-pop 1.6s ease-in-out ${i * 0.4}s infinite`,
            }}
          >
            <img
              src="/images/dimsum-loader.png"
              alt={`Dimsum ${i + 1}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))",
              }}
            />
          </div>
        ))}
      </div>

      {/* Brand only */}
      <div
        style={{
          textAlign: "center",
          color: "#F6E5BF",
          fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
          zIndex: 2,
          position: "relative",
        }}
      >
        <h1
          style={{
            fontSize: "1.4rem",
            fontWeight: 900,
            marginBottom: "4px",
            color: "#C9A84C",
            letterSpacing: "0.05em",
            textShadow: "0 2px 8px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.9)",
          }}
        >
          Si Fang Yuan
        </h1>
        <p
          style={{
            fontSize: "0.75rem",
            opacity: 0.85,
            fontStyle: "italic",
            color: "#F6E5BF",
            textShadow: "0 2px 6px rgba(0,0,0,0.7)",
          }}
        >
          四方缘点心
        </p>
      </div>

      <style>{`
        /* Pop-in animation that loops infinitely.
           - Start: scale 0, rotate -45deg, opacity 0
           - Peak:  scale 1.15, rotate 8deg, opacity 1
           - Rest:  scale 1, rotate 0deg, opacity 1
           - Fade out at end of cycle: scale 0.8, opacity 0
           Total cycle: 1.6s, then repeats. */
        @keyframes dimsum-pop {
          0% {
            transform: scale(0) rotate(-45deg);
            opacity: 0;
          }
          15% {
            transform: scale(1.15) rotate(8deg);
            opacity: 1;
          }
          25% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
          75% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
          90% {
            transform: scale(0.8) rotate(15deg);
            opacity: 0.5;
          }
          100% {
            transform: scale(0) rotate(45deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
