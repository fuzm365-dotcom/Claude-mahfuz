// Single source of truth: colors, fonts, easings, springs. "Midnight Cream".
import { Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/HindSiliguri";

export const { fontFamily: hindSiliguri } = loadFont("normal", {
  weights: ["500", "700"],
  subsets: ["bengali", "latin", "latin-ext"],
});

export const theme = {
  colors: {
    bg: "#0A0E1A", // midnight
    bgAlt: "#131A2C",
    primary: "#F2E6CF", // hero: cream
    accent: "#9EC5E8", // cold ice-blue (cold animation only)
    text: "#F8F2E6",
    textDim: "#A9A596",
    black: "#050507",
    glass: "rgba(242,230,207,0.07)",
    glassLine: "rgba(242,230,207,0.24)",
    glowHero: "rgba(242,230,207,0.38)",
    warm: "rgba(255,206,140,0.30)",
    shade: "rgba(5,7,12,0.88)",
  },
  fonts: { display: `${hindSiliguri}, 'Noto Sans Bengali', sans-serif` },
  radius: { card: 40, chip: 999 },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
