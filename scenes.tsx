import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { T } from "./timing";
import { Chip, Clip, Enter, Shell, Snow, Thermo, Words, text, useP } from "./kit";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = theme.colors;
const lerp = (f: number, a: number, b: number, from: number, to: number, ease = theme.ease.out) =>
  interpolate(f, [a, b], [from, to], { easing: ease, ...clampOpt });

const Abs: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);

// ───────── Sweater line-art (drawn in SVG, theme colors) ─────────
const SWEATER = "M155 50 L245 50 L245 105 L330 130 L385 270 L335 290 L305 225 L305 370 L95 370 L95 225 L65 290 L15 270 L70 130 L155 105 Z";
const Sweater: React.FC<{ draw: number; fill: string; fillOpacity: number; size: number }> = ({ draw, fill, fillOpacity, size }) => {
  const f = useCurrentFrame();
  const breathe = 1 + Math.sin(f / 22) * 0.012;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ transform: `scale(${breathe})`, filter: `drop-shadow(0 0 40px ${C.glowHero})` }}>
      <path d={SWEATER} fill={fill} fillOpacity={fillOpacity} />
      <path d={SWEATER} pathLength={1} fill="none" stroke={C.primary} strokeWidth={5} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d="M155 80 L245 80 M155 66 L245 66" pathLength={1} fill="none" stroke={C.primary} strokeWidth={4} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d="M95 345 L305 345" pathLength={1} fill="none" stroke={C.primary} strokeWidth={3} strokeLinecap="round" opacity={0.7} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  );
};

// ───────── S1 · Hook (Kinetic + cold animation) ─────────
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const level = lerp(f, 6, 78, 0.9, 0.1, theme.ease.inOut);
  const pulse = 0.55 + Math.sin(f / 9) * 0.1;
  return (
    <Shell cold>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 40%, ${C.accent}55 100%)`, opacity: pulse }} />
      <Snow count={70} />
      <Abs top={230}><Enter delay={T.hook.thermo} y={80}><Thermo level={level} color={C.accent} height={560} /></Enter></Abs>
      <Abs top={900} style={{ gap: 6 }}>
        <Words parts={[{ t: "শীতের" }, { t: "পোশাকে" }]} delay={T.hook.l1} size={112} />
        <Words parts={[{ t: "Style", hero: true, s: 1.55 }, { t: "বজায়" }, { t: "রাখতে" }]} delay={T.hook.l2} size={92} />
        <Words parts={[{ t: "comfort-এ" }, { t: "আপস?" }]} delay={T.hook.l3} size={112} />
      </Abs>
    </Shell>
  );
};

// ───────── S2 · Problem (strike-through cards) ─────────
const ProblemCard: React.FC<{ n: string; label: string; delay: number; shiver?: boolean }> = ({ n, label, delay, shiver }) => {
  const f = useCurrentFrame();
  const p = useP(delay);
  const strike = lerp(f, delay + 16, delay + 30, 0, 1);
  const x = shiver ? Math.sin(f * 1.7) * 5 * (1 - strike) : 0;
  const draw = lerp(f, delay + 18, delay + 34, 0, 1);
  return (
    <div style={{
      width: 900, height: 210, borderRadius: theme.radius.card, background: C.glass, border: `2px solid ${C.glassLine}`,
      backdropFilter: "blur(16px)", display: "flex", alignItems: "center", padding: "0 52px", columnGap: 36,
      opacity: p, transform: `translate(${x}px, ${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [0.93, 1])})`,
      boxShadow: "0 40px 80px -30px rgba(0,0,0,0.7)",
    }}>
      <span style={{ ...text, fontSize: 54, color: C.textDim }}>{n}</span>
      <span style={{ ...text, fontSize: 78, position: "relative", flex: 1, opacity: 1 - 0.35 * strike }}>
        {label}
        <div style={{ position: "absolute", left: -10, right: 30, top: "54%", height: 7, borderRadius: 4, background: C.primary, transformOrigin: "left", transform: `scaleX(${strike})` }} />
      </span>
      <svg width={84} height={84} viewBox="0 0 84 84">
        <circle cx={42} cy={42} r={36} pathLength={1} fill="none" stroke={C.primary} strokeWidth={5} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d="M28 28 L56 56 M56 28 L28 56" pathLength={1} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
    </div>
  );
};
export const Problem: React.FC = () => (
  <Shell cold>
    <Snow count={28} opacity={0.6} />
    <Abs top={330}><Words parts={[{ t: "শীত", hero: true, s: 1.3 }, { t: "মানছে" }, { t: "না?" }]} delay={T.problem.head} size={120} /></Abs>
    <Abs top={640} style={{ gap: 48 }}>
      <ProblemCard n="01" label="সাধারণ T-shirt" delay={T.problem.c1} shiver />
      <ProblemCard n="02" label="পাতলা কাপড়" delay={T.problem.c2} />
      <ProblemCard n="03" label="সাধারণ ডিজাইন" delay={T.problem.c3} />
    </Abs>
  </Shell>
);

// ───────── S3 · Product + fabric close-up (300 GSM) ─────────
export const Product: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pr = spring({ frame: f - T.product.counter, fps, config: { damping: 30, stiffness: 60, mass: 1 } });
  const value = Math.min(300, Math.floor(pr * 300));
  return (
    <Shell noBg>
      <Clip src="clips/fabric-closeup.mp4" rate={0.88} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,7,12,0.25) 0%, transparent 30%, ${C.shade} 74%)` }} />
      <Abs top={1090}>
        <Enter delay={T.product.counter} y={70}>
          <div style={{ display: "flex", alignItems: "baseline", columnGap: 28 }}>
            <span style={{ ...text, fontSize: 330, lineHeight: 1.1, color: C.primary, fontVariantNumeric: "tabular-nums", textShadow: `0 0 60px ${C.glowHero}` }}>{value}</span>
            <span style={{ ...text, fontSize: 120 }}>GSM</span>
          </div>
        </Enter>
        <Enter delay={T.product.chip}><Chip label="rib fabric" size={62} style={{ marginTop: 14 }} /></Enter>
        <div style={{ marginTop: 30 }}><Words parts={[{ t: "stylish" }, { t: "turtle" }, { t: "neck" }, { t: "T-shirt" }]} delay={T.product.sub} size={62} per={3} /></div>
      </Abs>
    </Shell>
  );
};

// ───────── S4 · High neck (callout ring on the collar) ─────────
export const Neck: React.FC = () => {
  const f = useCurrentFrame();
  const draw = lerp(f, T.neck.ring, T.neck.ring + 22, 0, 1);
  const pulse = 1 + Math.sin(f / 10) * 0.025;
  const line = lerp(f, T.neck.ring + 18, T.neck.ring + 32, 0, 1);
  return (
    <Shell noBg>
      <Clip src="clips/neck-black.mp4" rate={0.78} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 55%, ${C.shade} 88%)` }} />
      <svg width={460} height={460} viewBox="0 0 460 460" style={{ position: "absolute", left: 270, top: 960, transform: `scale(${pulse})`, filter: `drop-shadow(0 0 24px ${C.glowHero})` }}>
        <circle cx={230} cy={230} r={210} pathLength={1} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} transform="rotate(-90 230 230)" />
      </svg>
      <div style={{ position: "absolute", left: 539, top: 1420, width: 4, height: 70 * line, background: C.primary, borderRadius: 2 }} />
      <Abs top={1480}>
        <Enter delay={T.neck.label}><Chip label="High Neck" hero size={64} /></Enter>
        <div style={{ marginTop: 18 }}><Words parts={[{ t: "গলা" }, { t: "একদম" }, { t: "আবৃত" }]} delay={T.neck.bn} size={84} /></div>
      </Abs>
    </Shell>
  );
};

// ───────── S5 · Comfort (two full-body clips) + cold → warm ─────────
const Panel: React.FC<{ src: string; left: number; delay: number; warmK: number }> = ({ src, left, delay, warmK }) => {
  const p = useP(delay);
  return (
    <div style={{
      position: "absolute", left, top: 540, width: 460, height: 818, borderRadius: theme.radius.card, overflow: "hidden",
      opacity: p, transform: `translateY(${interpolate(p, [0, 1], [90, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
      border: `2px solid ${warmK > 0.01 ? C.primary : C.glassLine}`,
      boxShadow: `0 40px 80px -20px rgba(0,0,0,0.7), 0 0 ${80 * warmK}px ${C.warm}`,
    }}>
      <Clip src={src} zoom={1.05} />
    </div>
  );
};
export const Comfort: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, T.comfort.cold, T.comfort.cold + 24, 0, 1);
  const warmK = lerp(f, T.comfort.cold + 14, T.comfort.cold + 44, 0, 1);
  return (
    <Shell warm={warmK > 0.5}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${C.warm}, transparent 65%)`, opacity: warmK }} />
      <Abs top={250}><Words parts={[{ t: "আরামদায়ক" }, { t: "পরার" }, { t: "অভিজ্ঞতা" }]} delay={T.comfort.head} size={92} /></Abs>
      <Panel src="clips/full-black.mp4" left={60} delay={T.comfort.p1} warmK={warmK} />
      <Panel src="clips/full-offwhite.mp4" left={560} delay={T.comfort.p2} warmK={warmK} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, ${C.accent}44 100%)`, opacity: k * (1 - warmK) }} />
      <Snow count={55} opacity={k} />
      <Abs top={1450} style={{ opacity: k }}>
        <Words parts={[{ t: "শীতে" }, { t: "বাড়তি" }, { t: "উষ্ণতা", hero: true, s: 1.2 }]} delay={T.comfort.cold + 4} size={88} />
      </Abs>
    </Shell>
  );
};

// ───────── S6 · Smart + premium look (line-draw sweater) ─────────
export const Look: React.FC = () => {
  const f = useCurrentFrame();
  const draw = lerp(f, T.look.draw, T.look.draw + 34, 0, 1, theme.ease.inOut);
  const black = lerp(f, T.look.black, T.look.black + 14, 0, 1);
  const wordsO = lerp(f, T.look.black - 6, T.look.black + 2, 1, 0);
  return (
    <Shell>
      <Abs top={320}><Sweater draw={draw} fill={C.black} fillOpacity={black} size={620} /></Abs>
      <Abs top={1010} style={{ opacity: wordsO, gap: 0 }}>
        <Words parts={[{ t: "Smart" }]} delay={T.look.w1} size={130} />
        <Words parts={[{ t: "Premium", hero: true }]} delay={T.look.w2} size={150} />
        <Words parts={[{ t: "Look" }]} delay={T.look.w3} size={130} />
      </Abs>
      <Abs top={1180}><Enter delay={T.look.black + 6}><Chip label="Classic Black" size={80} hero /></Enter></Abs>
    </Shell>
  );
};

// ───────── S7 · Off-white + limited stock + size/order ─────────
export const Colors: React.FC = () => {
  const f = useCurrentFrame();
  const draw = 1;
  const toCream = lerp(f, 2, 18, 0, 1);
  const meter = lerp(f, T.colors.stock + 6, T.colors.stock + 50, 1, 0.16, theme.ease.inOut);
  return (
    <Shell>
      <Abs top={250}>
        <svg width={0} height={0} />
        <div style={{ position: "relative", width: 520, height: 520 }}>
          <div style={{ position: "absolute", inset: 0 }}><Sweater draw={draw} fill={C.black} fillOpacity={1 - toCream} size={520} /></div>
          <div style={{ position: "absolute", inset: 0, opacity: toCream }}><Sweater draw={draw} fill={C.primary} fillOpacity={0.92} size={520} /></div>
        </div>
      </Abs>
      <Abs top={800}><Enter delay={T.colors.white + 6}><Chip label="Elegant Off-white" size={70} hero /></Enter></Abs>
      <Abs top={1010}>
        <Words parts={[{ t: "Stock" }, { t: "একদম" }, { t: "সীমিত", hero: true, s: 1.2 }]} delay={T.colors.stock} size={86} />
        <Enter delay={T.colors.stock + 8} style={{ marginTop: 34 }}>
          <div style={{ width: 820, height: 30, borderRadius: 15, background: C.glass, border: `2px solid ${C.glassLine}`, overflow: "hidden" }}>
            <div style={{ width: `${meter * 100}%`, height: "100%", borderRadius: 15, background: `linear-gradient(90deg, ${C.textDim}, ${C.primary})` }} />
          </div>
        </Enter>
      </Abs>
      <Abs top={1400} style={{ flexDirection: "row", justifyContent: "center", columnGap: 40 }}>
        <Enter delay={T.colors.size}><Chip label="Size" size={66} /></Enter>
        <Enter delay={T.colors.size + 8}><Chip label="Order" size={66} /></Enter>
      </Abs>
    </Shell>
  );
};

// ───────── S8 · CTA (logo + inbox / website) ─────────
const CtaPill: React.FC<{ label: string; delay: number; hero?: boolean }> = ({ label, delay, hero }) => {
  const f = useCurrentFrame();
  const p = useP(delay, theme.spring.bouncy);
  const press = lerp(f, delay + 12, delay + 16, 1, 0.94) * lerp(f, delay + 16, delay + 24, 1, 1.0526);
  const sweep = lerp(f, delay + 14, delay + 34, -30, 130);
  return (
    <div style={{
      position: "relative", overflow: "hidden", width: 560, textAlign: "center", ...text, fontSize: 74, padding: "20px 0",
      borderRadius: theme.radius.chip, background: hero ? C.primary : C.glass, color: hero ? C.bg : C.text,
      border: `2px solid ${C.glassLine}`, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.8, 1]) * press})`,
      boxShadow: hero ? `0 0 70px ${C.glowHero}` : "none",
    }}>
      {label}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "22%", background: "rgba(255,255,255,0.35)", transform: "skewX(-20deg)" }} />
    </div>
  );
};
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const p = useP(T.cta.logo, theme.spring.bouncy);
  const float = Math.sin(f / 30) * 6;
  return (
    <Shell>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, ${C.primary}2e, transparent 55%)` }} />
      <Abs top={430} style={{ transform: `translateY(${float}px)` }}>
        <Img src={staticFile("logo.png")} style={{ width: 800, height: "auto", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(${interpolate(p, [0, 1], [-6, 0])}deg)`, filter: `drop-shadow(0 0 50px ${C.glowHero})` }} />
      </Abs>
      <Abs top={900}><Words parts={[{ t: "বিস্তারিত" }, { t: "জানতে" }]} delay={T.cta.logo + 10} size={84} /></Abs>
      <Abs top={1110} style={{ gap: 44 }}>
        <CtaPill label="Inbox" delay={T.cta.inbox} hero />
        <CtaPill label="Website" delay={T.cta.web} />
      </Abs>
    </Shell>
  );
};
