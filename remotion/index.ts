import React from "react";
import { Composition } from "remotion";
import { VintageShort } from "./VintageShort";
import storyData from "../public/story.json";

export const RemotionRoot: React.FC = () => {
  const totalFrames = (storyData as { totalFrames?: number }).totalFrames || 1200;
  return (
    <Composition
      id="VintageShort"
      component={VintageShort}
      durationInFrames={totalFrames}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
