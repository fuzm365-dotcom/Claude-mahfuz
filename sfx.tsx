import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { FLAGS } from "./config";
import { FPS, SC, T, seqFrom } from "./timing";
import { wipeFrames } from "./kit";

type Name = "pop" | "click" | "whoosh" | "chime" | "thud";
type Ev = { f: number; s: Name; v: number; r?: number };
const a = (scene: number, local: number) => seqFrom[scene] + local - 2; // 2 frames early = feels synced

const events: Ev[] = [
  ...wipeFrames.map((f, i): Ev => ({ f, s: "whoosh", v: 0.24, r: [1, 0.94, 1.06][i % 3] })),
  // hook
  { f: a(SC.hook, 2), s: "thud", v: 0.3 },
  { f: a(SC.hook, T.hook.l1), s: "pop", v: 0.24 }, { f: a(SC.hook, T.hook.l2), s: "pop", v: 0.26, r: 1.08 }, { f: a(SC.hook, T.hook.l3), s: "pop", v: 0.24, r: 0.95 },
  // problem
  ...[T.problem.c1, T.problem.c2, T.problem.c3].flatMap((d, i): Ev[] => [
    { f: a(SC.problem, d), s: "pop", v: 0.24, r: 1 + i * 0.06 }, { f: a(SC.problem, d + 16), s: "click", v: 0.22, r: 1 + i * 0.05 }]),
  // product
  { f: a(SC.product, T.product.counter), s: "pop", v: 0.26 }, { f: a(SC.product, T.product.counter + 42), s: "click", v: 0.25 },
  { f: a(SC.product, T.product.chip), s: "pop", v: 0.24, r: 1.07 },
  // neck
  { f: a(SC.neck, T.neck.ring), s: "click", v: 0.24 }, { f: a(SC.neck, T.neck.label), s: "pop", v: 0.26 }, { f: a(SC.neck, T.neck.bn), s: "pop", v: 0.22, r: 1.06 },
  // comfort
  { f: a(SC.comfort, T.comfort.p1), s: "pop", v: 0.26 }, { f: a(SC.comfort, T.comfort.p2), s: "pop", v: 0.26, r: 1.08 },
  { f: a(SC.comfort, T.comfort.cold), s: "chime", v: 0.16, r: 1.25 },
  // look
  { f: a(SC.look, T.look.w1), s: "pop", v: 0.22 }, { f: a(SC.look, T.look.w2), s: "pop", v: 0.24, r: 1.07 }, { f: a(SC.look, T.look.w3), s: "pop", v: 0.22, r: 0.96 },
  { f: a(SC.look, T.look.black), s: "click", v: 0.26 },
  // colors
  { f: a(SC.colors, 4), s: "click", v: 0.22, r: 1.1 }, { f: a(SC.colors, T.colors.stock), s: "pop", v: 0.26 },
  { f: a(SC.colors, T.colors.size), s: "click", v: 0.24 }, { f: a(SC.colors, T.colors.size + 8), s: "click", v: 0.24, r: 1.1 },
  // cta
  { f: a(SC.cta, T.cta.logo), s: "chime", v: 0.3 },
  { f: a(SC.cta, T.cta.inbox + 12), s: "click", v: 0.26 }, { f: a(SC.cta, T.cta.web + 12), s: "click", v: 0.24, r: 1.1 },
];

export const Sfx: React.FC = () => {
  if (!FLAGS.sfx) return null;
  return (
    <>
      {events.map((e, i) => (
        <Sequence key={i} from={Math.max(0, e.f)} durationInFrames={Math.ceil(FPS * 0.9)}>
          <Audio src={staticFile(`sfx/${e.s}.wav`)} volume={e.v} playbackRate={e.r ?? 1} />
        </Sequence>
      ))}
    </>
  );
};
