import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  getRemotionEnvironment, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import { FLAGS } from "./config";
import { HEIGHT, WIDTH, TOTAL, seqFrom, SCENE_COUNT, LEAD } from "./timing";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const text: React.CSSProperties = {
  fontFamily: theme.fonts.display, fontWeight: 700, letterSpacing: 0, lineHeight: 1.3,
  color: theme.colors.text,
};

// ---------- entrance ----------
export const useP = (delay = 0, cfg: { damping: number; stiffness: number; mass: number } = theme.spring.smooth) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: cfg });
};

export const Enter: React.FC<{ delay?: number; y?: number; from?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ delay = 0, y = 50, from = 0.92, children, style }) => {
    const p = useP(delay);
    return (
      <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [from, 1])})`, ...style }}>
        {children}
      </div>
    );
  };

// ---------- word-by-word (split ONLY on spaces; Bangla clusters are never broken) ----------
export type Part = { t: string; hero?: boolean; s?: number };
export const Words: React.FC<{ parts: Part[]; delay: number; size: number; per?: number; justify?: string }> =
  ({ parts, delay, size, per = 4, justify = "center" }) => {
    const f = useCurrentFrame();
    const { fps } = useVideoConfig();
    return (
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: justify, columnGap: 24, rowGap: 4 }}>
        {parts.map((p, i) => {
          const pr = spring({ frame: f - delay - i * per, fps, config: theme.spring.snappy });
          return (
            <span key={i} style={{
              ...text, display: "inline-block", fontSize: size * (p.s ?? 1),
              color: p.hero ? theme.colors.primary : theme.colors.text,
              textShadow: p.hero ? `0 0 50px ${theme.colors.glowHero}` : "none",
              opacity: pr, transform: `translateY(${interpolate(pr, [0, 1], [36, 0])}px) scale(${interpolate(pr, [0, 1], [0.94, 1])})`,
            }}>{p.t}</span>
          );
        })}
      </div>
    );
  };

// ---------- backgrounds / finishing ----------
export const BgMesh: React.FC<{ cold?: boolean; warm?: boolean }> = ({ cold, warm }) => {
  const f = useCurrentFrame();
  const d1 = Math.sin(f / 55) * 60, d2 = Math.cos(f / 70) * 50;
  const c1 = warm ? theme.colors.warm : cold ? `${theme.colors.accent}38` : `${theme.colors.primary}22`;
  const c2 = cold ? `${theme.colors.accent}24` : `${theme.colors.primary}14`;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${theme.colors.bgAlt}, ${theme.colors.bg} 60%)` }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", top: -500, left: -350 + d1, filter: "blur(60px)", background: `radial-gradient(circle, ${c1}, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", bottom: -450, right: -350 - d2, filter: "blur(70px)", background: `radial-gradient(circle, ${c2}, transparent 65%)` }} />
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: theme.colors.primary, mixBlendMode: "soft-light", opacity: 0.14 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 26%, transparent 74%, rgba(0,0,0,0.22))" }} />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px", backgroundPosition: `${(f * 7) % 220}px ${(f * 13) % 220}px`, opacity: 0.06, mixBlendMode: "overlay" }} />;
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
);

// ---------- scene shell: bg + content + short exit ----------
export const Shell: React.FC<{ children: React.ReactNode; cold?: boolean; warm?: boolean; noBg?: boolean }> = ({ children, cold, warm, noBg }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const k = interpolate(f, [d - 8, d - 1], [0, 1], { easing: theme.ease.in, ...clampOpt });
  return (
    <AbsoluteFill>
      {!noBg && <BgMesh cold={cold} warm={warm} />}
      <AbsoluteFill style={{ opacity: 1 - 0.4 * k, transform: `scale(${1 + 0.03 * k})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- snow (cold animation) ----------
export const Snow: React.FC<{ count?: number; opacity?: number }> = ({ count = 60, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const size = 5 + random(`s${i}`) * 15;
        const speed = 2.2 + random(`v${i}`) * 4.2 + size / 9;
        const x0 = random(`x${i}`) * WIDTH;
        const off = random(`o${i}`) * (HEIGHT + 100);
        const y = ((f * speed + off) % (HEIGHT + 100)) - 50;
        const x = x0 + Math.sin(f / (22 + random(`w${i}`) * 20) + i) * (24 + size);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: theme.colors.text, opacity: 0.35 + random(`a${i}`) * 0.5, filter: size > 14 ? "blur(2px)" : "none", boxShadow: `0 0 ${size}px ${theme.colors.accent}` }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- thermometer (drawn in SVG) ----------
export const Thermo: React.FC<{ level: number; color: string; height?: number }> = ({ level, color, height = 560 }) => {
  const w = height * 0.3;
  const top = 310 - level * 270;
  return (
    <svg width={w} height={height} viewBox="0 0 120 400">
      <rect x="40" y="20" width="40" height="290" rx="20" fill="none" stroke={theme.colors.primary} strokeWidth="5" opacity="0.9" />
      <circle cx="60" cy="335" r="44" fill="none" stroke={theme.colors.primary} strokeWidth="5" opacity="0.9" />
      <rect x="51" y={top} width="18" height={340 - top} rx="9" fill={color} />
      <circle cx="60" cy="335" r="30" fill={color} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="90" x2={i % 2 ? 100 : 108} y1={60 + i * 52} y2={60 + i * 52} stroke={theme.colors.primary} strokeWidth="4" opacity="0.7" strokeLinecap="round" />
      ))}
    </svg>
  );
};

// ---------- video clip (always OffthreadVideo, muted) ----------
export const Clip: React.FC<{ src: string; rate?: number; zoom?: number; style?: React.CSSProperties }> = ({ src, rate = 1, zoom = 1.06, style }) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const s = interpolate(f, [0, d], [1, zoom], { easing: theme.ease.inOut, ...clampOpt });
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})` }} />
    </AbsoluteFill>
  );
};

// ---------- glass chip ----------
export const Chip: React.FC<{ label: string; size?: number; hero?: boolean; style?: React.CSSProperties }> = ({ label, size = 56, hero, style }) => (
  <div style={{
    ...text, fontSize: size, padding: "14px 44px", borderRadius: theme.radius.chip,
    background: hero ? theme.colors.primary : theme.colors.glass,
    color: hero ? theme.colors.bg : theme.colors.text,
    border: `2px solid ${theme.colors.glassLine}`, backdropFilter: "blur(14px)", ...style,
  }}>{label}</div>
);

// ---------- scene-change wipe (cut is hidden behind it) ----------
const WipePanel: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 12], [WIDTH * 1.25, -WIDTH * 1.25], { easing: theme.ease.inOut, ...clampOpt });
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -100, bottom: -100, width: WIDTH * 1.5, left: -WIDTH * 0.25, transform: `translateX(${x}px) skewX(-8deg)`, background: `linear-gradient(90deg, ${theme.colors.accent}00, ${theme.colors.primary} 18%, ${theme.colors.primary} 82%, ${theme.colors.accent}00)`, filter: "blur(6px)" }} />
    </AbsoluteFill>
  );
};
export const Wipes: React.FC = () => (
  <>
    {Array.from({ length: SCENE_COUNT - 1 }).map((_, i) => (
      <Sequence key={i} from={seqFrom[i + 1] - 6} durationInFrames={12}><WipePanel /></Sequence>
    ))}
  </>
);
export const wipeFrames = Array.from({ length: SCENE_COUNT - 1 }).map((_, i) => seqFrom[i + 1] - 6);

// ---------- corner logo (user PNG, never distorted) ----------
export const CornerLogo: React.FC = () => {
  const p = useP(10, theme.spring.smooth);
  return (
    <Img src={staticFile("logo.png")} style={{
      position: "absolute", top: 120, right: 56, width: 210, height: "auto",
      opacity: p * 0.95, transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)`,
      filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.55))",
    }} />
  );
};

// ---------- voiceover preview (only if public/voiceover.mp3 exists) ----------
export const PreviewAudio: React.FC = () => {
  const enabled = FLAGS.previewVoiceover && (!getRemotionEnvironment().isRendering || FLAGS.renderVoiceover);
  const [ok, setOk] = React.useState(false);
  const [handle] = React.useState(() => delayRender("voiceover check"));
  React.useEffect(() => {
    let alive = true;
    if (!enabled) { continueRender(handle); return; }
    fetch(staticFile("voiceover.mp3"), { method: "HEAD" })
      .then((r) => { if (alive) setOk(r.ok && (r.headers.get("content-type") || "").includes("audio")); })
      .catch(() => undefined)
      .finally(() => continueRender(handle));
    return () => { alive = false; };
  }, [enabled, handle]);
  if (!enabled || !ok) return null;
  return <Audio src={staticFile("voiceover.mp3")} volume={1} />;
};

export { TOTAL, LEAD };
