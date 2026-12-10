import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {VintageShort, Story} from './VintageShort';

const FALLBACK_FRAMES = 1200; // 40 seconds at 30fps

const RemotionRoot: React.FC = () =>
  React.createElement(Composition as any, {
    id: 'VintageShort',
    component: VintageShort,
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: FALLBACK_FRAMES,
    defaultProps: {story: {title: 'placeholder', beats: []} as Story},
    calculateMetadata: async () => {
      try {
        const res = await fetch(staticFile('story.json'));
        const story = (await res.json()) as Story;
        return {
          durationInFrames: story.durationInFrames ?? FALLBACK_FRAMES,
          props: {story},
        };
      } catch {
        return {durationInFrames: FALLBACK_FRAMES};
      }
    },
  });

registerRoot(RemotionRoot);
