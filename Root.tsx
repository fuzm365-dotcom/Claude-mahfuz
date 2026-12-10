import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { FPS, HEIGHT, WIDTH, TOTAL, seqFrom, seqDur, SC } from "./timing";
import { CornerLogo, Grade, Grain, PreviewAudio, Vignette, Wipes } from "./kit";
import { Sfx } from "./sfx";
import { Hook, Problem, Product, Neck, Comfort, Look, Colors, Cta } from "./scenes";
import { theme } from "./theme";

const order = [Hook, Problem, Product, Neck, Comfort, Look, Colors, Cta];

const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
    {order.map((Scene, i) => (
      <Sequence key={i} from={seqFrom[i]} durationInFrames={seqDur(i)}><Scene /></Sequence>
    ))}
    <Sequence from={0} durationInFrames={seqFrom[SC.cta] + 4}><CornerLogo /></Sequence>
    <Wipes />
    <Grade />
    <Grain />
    <Vignette />
    <Sfx />
    <PreviewAudio />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
);
