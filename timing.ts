// ALL timing is derived from the SRT cues (src/cues.ts). Nothing is hand-placed.
import { cues } from "./cues";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const sec = (s: number) => Math.round(s * FPS);
export const TOTAL = sec(cues[cues.length - 1].end);
export const LEAD = 5; // visuals enter ~5 frames before the related narration

/** absolute frame at a fraction of a cue's duration */
export const cueF = (c: number, frac = 0) => {
  const a = sec(cues[c].start);
  const b = sec(cues[c].end);
  return Math.round(a + frac * (b - a));
};

// Scene i is built around cue i (scene 0 also covers the lead-in before cue 0).
const boundary = (i: number) => (i === 0 ? 0 : sec(cues[i - 1].end));
export const SCENE_COUNT = cues.length;
export const seqFrom = Array.from({ length: SCENE_COUNT }, (_, i) =>
  i === 0 ? 0 : boundary(i) - LEAD
);
export const seqDur = (i: number) =>
  (i === SCENE_COUNT - 1 ? TOTAL : seqFrom[i + 1]) - seqFrom[i];

/** local frame (inside scene `s`) for a cue-relative moment, entering LEAD frames early */
export const at = (s: number, c: number, frac = 0) =>
  Math.max(0, cueF(c, frac) - LEAD - seqFrom[s]);

export const SC = { hook: 0, problem: 1, product: 2, neck: 3, comfort: 4, look: 5, colors: 6, cta: 7 } as const;

// Key local entrance frames per scene (shared by visuals AND sound effects)
export const T = {
  hook: { thermo: 0, l1: 3, l2: at(0, 0, 0.3), l3: at(0, 0, 0.56) },
  problem: { head: 0, c1: at(1, 1, 0.04), c2: at(1, 1, 0.3), c3: at(1, 1, 0.55) },
  product: { counter: at(2, 2, 0.16), chip: at(2, 2, 0.5), sub: at(2, 2, 0.7) },
  neck: { ring: 4, label: at(3, 3, 0.08), bn: at(3, 3, 0.45) },
  comfort: { head: 2, p1: 8, p2: 16, cold: at(4, 4, 0.42) },
  look: { draw: 0, w1: at(5, 5, 0.1), w2: at(5, 5, 0.28), w3: at(5, 5, 0.44), black: at(5, 5, 0.62) },
  colors: { white: 0, stock: at(6, 6, 0.24), size: at(6, 6, 0.6) },
  cta: { logo: 2, inbox: at(7, 7, 0.3), web: at(7, 7, 0.62) },
};
