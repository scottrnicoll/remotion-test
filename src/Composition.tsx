import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

const FADE_FRAMES = 25;
const ACCENT = "#d4a853"; // warm gold

// ── Film grain ─────────────────────────────────────────────────────────────────
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.055 }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.68" numOctaves="4" seed={frame} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// ── Vignette ───────────────────────────────────────────────────────────────────
const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: "radial-gradient(ellipse at 50% 50%, transparent 46%, rgba(0,0,0,0.75) 100%)",
    }}
  />
);

// ── Documentary lower third ────────────────────────────────────────────────────
// Amber vertical bar grows in, then location name slides in, then meta fades.
const LowerThird: React.FC<{
  location: string;
  country: string;
  meta: string;
  delay?: number;
}> = ({ location, country, meta, delay = 18 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - delay);

  const barH = interpolate(
    spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 0.5 * fps }),
    [0, 1],
    [0, 54]
  );

  const locSpring = spring({ frame: Math.max(0, f - 6), fps, config: { damping: 200 }, durationInFrames: 0.6 * fps });
  const locX = interpolate(locSpring, [0, 1], [-28, 0]);
  const locOpacity = interpolate(f, [6, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const metaOpacity = interpolate(f, [22, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 68,
        left: 56,
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
      }}
    >
      {/* Amber vertical bar */}
      <div style={{ width: 3, height: barH, backgroundColor: ACCENT, marginTop: 3, flexShrink: 0 }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {/* Location name */}
        <div
          style={{
            color: "white",
            fontSize: 28,
            fontWeight: 600,
            fontFamily: "system-ui, -apple-system, sans-serif",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            textShadow: "0 1px 14px rgba(0,0,0,0.95)",
            transform: `translateX(${locX}px)`,
            opacity: locOpacity,
          }}
        >
          {location}
        </div>

        {/* Country · coordinates · date */}
        <div
          style={{
            color: "rgba(255,255,255,0.55)",
            fontSize: 13,
            fontFamily: "system-ui, -apple-system, sans-serif",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            textShadow: "0 1px 10px rgba(0,0,0,0.95)",
            opacity: metaOpacity,
          }}
        >
          {country} · {meta}
        </div>
      </div>
    </div>
  );
};

// ── Chapter indicator ──────────────────────────────────────────────────────────
const ChapterIndicator: React.FC<{ current: number; total: number; delay?: number }> = ({
  current,
  total,
  delay = 12,
}) => {
  const frame = useCurrentFrame();
  const f = Math.max(0, frame - delay);
  const opacity = interpolate(f, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        right: 56,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity,
      }}
    >
      <div style={{ color: ACCENT, fontSize: 12, fontFamily: "system-ui", letterSpacing: "0.25em", fontWeight: 600 }}>
        {String(current).padStart(2, "0")}
      </div>
      <div style={{ width: 22, height: 1, backgroundColor: "rgba(255,255,255,0.25)" }} />
      <div style={{ color: "rgba(255,255,255,0.28)", fontSize: 12, fontFamily: "system-ui", letterSpacing: "0.25em" }}>
        {String(total).padStart(2, "0")}
      </div>
    </div>
  );
};

// ── Opening title ──────────────────────────────────────────────────────────────
// "SOUTH" in white, "AMERICA" in amber — letter by letter.
// A thin amber line grows between the two words.
// Subtitle fades in at the end.

const LINE1 = "SOUTH".split("");
const LINE2 = "AMERICA".split("");
const LINE2_START = LINE1.length * 3 + 10; // frame when line 2 starts
const SUBTITLE_START = LINE2_START + LINE2.length * 3 + 20;

const OpeningTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  // Amber divider line grows from center outward
  const lineProgress = spring({
    frame: Math.max(0, frame - LINE2_START + 2),
    fps,
    config: { damping: 200 },
    durationInFrames: 0.5 * fps,
  });
  const lineW = interpolate(lineProgress, [0, 1], [0, 160]);

  // Subtitle
  const subtitleOpacity = interpolate(frame, [SUBTITLE_START, SUBTITLE_START + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderLetters = (chars: string[], startDelay: number, color: string) =>
    chars.map((char, i) => {
      const f = frame - startDelay - i * 3;
      const opacity = interpolate(f, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const y = interpolate(f, [0, 14], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <span key={i} style={{ display: "inline-block", opacity, transform: `translateY(${y}px)`, color }}>
          {char}
        </span>
      );
    });

  const titleStyle: React.CSSProperties = {
    fontSize: 90,
    fontWeight: 200,
    fontFamily: "system-ui, -apple-system, sans-serif",
    letterSpacing: "0.38em",
    display: "flex",
    lineHeight: 1,
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#080808",
        opacity: containerOpacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
      }}
    >
      <div style={titleStyle}>{renderLetters(LINE1, 0, "white")}</div>

      {/* Amber divider */}
      <div style={{ width: lineW, height: 1, backgroundColor: ACCENT, margin: "14px 0" }} />

      <div style={titleStyle}>{renderLetters(LINE2, LINE2_START, ACCENT)}</div>

      {/* Subtitle */}
      <div
        style={{
          opacity: subtitleOpacity,
          color: "rgba(255,255,255,0.3)",
          fontSize: 13,
          fontFamily: "system-ui, -apple-system, sans-serif",
          letterSpacing: "0.55em",
          textTransform: "uppercase",
          marginTop: 28,
        }}
      >
        A journey through the andes · 2023 — 2024
      </div>
    </AbsoluteFill>
  );
};

// ── Travel photo slide ─────────────────────────────────────────────────────────
type KenBurns = {
  startScale: number;
  endScale: number;
  startTx: number;
  endTx: number;
  startTy: number;
  endTy: number;
};

const TravelSlide: React.FC<{
  src: string;
  location: string;
  country: string;
  meta: string;
  chapter: number;
  totalChapters: number;
  kb: KenBurns;
}> = ({ src, location, country, meta, chapter, totalChapters, kb }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const scale = interpolate(frame, [0, durationInFrames], [kb.startScale, kb.endScale], clamp);
  const tx = interpolate(frame, [0, durationInFrames], [kb.startTx, kb.endTx], clamp);
  const ty = interpolate(frame, [0, durationInFrames], [kb.startTy, kb.endTy], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          imageOrientation: "from-image",
          transform: `scale(${scale}) translate(${tx}%, ${ty}%)`,
          filter: "sepia(0.1) saturate(1.12) contrast(1.05) brightness(0.95)",
        }}
      />

      {/* Gradient for lower third readability */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.15) 35%, transparent 60%), " +
            "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 20%)",
        }}
      />

      <ChapterIndicator current={chapter} total={totalChapters} />
      <LowerThird location={location} country={country} meta={meta} />
    </AbsoluteFill>
  );
};

// ── Closing card ───────────────────────────────────────────────────────────────
// Word-by-word reveal of a closing line, then a subtitle.
const CLOSING_WORDS = ["The", "world", "is", "yours."];

const ClosingCard: React.FC = () => {
  const frame = useCurrentFrame();

  const containerOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  const taglineOpacity = interpolate(frame, [50, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#080808",
        opacity: containerOpacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
      }}
    >
      {/* Word-by-word reveal */}
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
        {CLOSING_WORDS.map((word, i) => {
          const f = frame - i * 10 - 15;
          const opacity = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const y = interpolate(f, [0, 20], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: word === "yours." ? ACCENT : "white",
                fontSize: 58,
                fontWeight: 200,
                fontFamily: "system-ui, -apple-system, sans-serif",
                letterSpacing: "0.04em",
                opacity,
                transform: `translateY(${y}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {/* Tagline */}
      <div
        style={{
          opacity: taglineOpacity,
          color: "rgba(255,255,255,0.28)",
          fontSize: 13,
          fontFamily: "system-ui, -apple-system, sans-serif",
          letterSpacing: "0.5em",
          textTransform: "uppercase",
        }}
      >
        South America · 2023 — 2024
      </div>
    </AbsoluteFill>
  );
};

// ── Root composition ───────────────────────────────────────────────────────────
// Opening(90) + Photo×3(90 each) + Closing(75) − 4 fades(25) = 335 frames (≈11.2s)
export const MyComposition: React.FC = () => {
  return (
    <AbsoluteFill>
      <TransitionSeries>
        {/* Opening title */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <OpeningTitle />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_FRAMES })} />

        {/* 01 — Patagonia, Argentina */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <TravelSlide
            src="20231228_133518.jpg"
            location="Patagonia"
            country="Argentina"
            meta="December 2023 · 50°56′S 73°24′W"
            chapter={1}
            totalChapters={3}
            kb={{ startScale: 1.0, endScale: 1.08, startTx: 0, endTx: -1.5, startTy: 0, endTy: -2 }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_FRAMES })} />

        {/* 02 — Salar de Uyuni, Bolivia */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <TravelSlide
            src="20240804_174947 (1).jpg"
            location="Salar de Uyuni"
            country="Bolivia"
            meta="August 2024 · 20°08′S 67°29′W"
            chapter={2}
            totalChapters={3}
            kb={{ startScale: 1.06, endScale: 1.06, startTx: -4, endTx: 4, startTy: 0, endTy: 0 }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_FRAMES })} />

        {/* 03 — The Night Sky */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <TravelSlide
            src="The Night Sky 1.jpg"
            location="The Night Sky"
            country="South America"
            meta="Under the stars"
            chapter={3}
            totalChapters={3}
            kb={{ startScale: 1.1, endScale: 1.0, startTx: 0, endTx: 0, startTy: -2, endTy: 1 }}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE_FRAMES })} />

        {/* Closing card */}
        <TransitionSeries.Sequence durationInFrames={75}>
          <ClosingCard />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Global overlays */}
      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};
