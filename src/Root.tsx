import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";

// Opening(90) + Photo×3(90ea) + Closing(75) − 4 fades(25) = 335 frames (≈11.2s at 30fps)
const TOTAL_FRAMES = 335;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComp"
        component={MyComposition}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
