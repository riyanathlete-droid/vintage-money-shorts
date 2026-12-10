import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Expression = 'panicking' | 'scheming' | 'shocked' | 'smug' | 'broke';

export type Beat = {
  start: number;
  end: number;
  narration: string;
  expression: Expression;
  prop: string;
  on_screen: string;
  stamp?: string;
};

export type Story = {
  title: string;
  durationInFrames?: number;
  beats: Beat[];
};

export const PAPER = '#F3E8D2';
export const INK = '#1A1612';
export const CRIMSON = '#B81D13';

const Grain: React.FC = () => (
  <svg style={{position: 'absolute', inset: 0, opacity: 0.12, pointerEvents: 'none'}} width="100%" height="100%">
    <filter id="paperGrain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#paperGrain)" />
  </svg>
);

const mouthPath = (e: Expression): string => {
  switch (e) {
    case 'panicking':
      return 'M 40 86 Q 50 72 60 86';
    case 'scheming':
      return 'M 40 84 Q 50 92 60 80';
    case 'shocked':
      return 'M 44 84 Q 50 98 56 84';
    case 'smug':
      return 'M 40 82 Q 50 94 62 78';
    case 'broke':
      return 'M 40 90 Q 50 80 60 90';
  }
};

const StickmanRig: React.FC<{expression: Expression}> = ({expression}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 10, mass: 0.6}});
  const blink = frame % 95 < 4 ? 0.1 : 1;
  const bob = Math.sin(frame / 6) * 4;
  const armSwing = expression === 'panicking' ? Math.sin(frame / 3) * 14 : expression === 'broke' ? 8 : 0;
  return (
    <svg viewBox="0 0 100 200" width={460} height={920} style={{transform: `translateY(${bob}px) scale(${0.85 + pop * 0.15})`, overflow: 'visible'}}>
      <g stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx={50} cy={50} r={30} fill="#FFFDF7" />
        <path d="M 50 80 Q 48 110 50 130" />
        <path d={`M 50 95 Q 30 ${110 + armSwing} 22 130`} />
        <path d={`M 50 95 Q 72 ${105 - armSwing} 80 120`} />
        <path d="M 50 130 Q 38 155 30 190" />
        <path d="M 50 130 Q 64 155 72 190" />
        <g transform={`translate(50 46) scale(1 ${blink}) translate(-50 -46)`}>
          <circle cx={40} cy={46} r={4} fill={INK} />
          <circle cx={60} cy={46} r={4} fill={INK} />
        </g>
        <path d={mouthPath(expression)} />
      </g>
    </svg>
  );
};

const Stamp: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const slam = spring({frame, fps, config: {damping: 8, stiffness: 220}});
  return (
    <div
      style={{
        position: 'absolute',
        top: 170,
        left: 0,
        right: 0,
        margin: '0 auto',
        width: 'fit-content',
        padding: '20px 30px',
        border: `10px solid ${CRIMSON}`,
        color: CRIMSON,
        fontFamily: 'Georgia, serif',
        fontSize: 84,
        fontWeight: 900,
        letterSpacing: 4,
        transform: `rotate(-6deg) scale(${1.6 - slam * 0.6})`,
        opacity: Math.min(1, slam * 1.5),
        mixBlendMode: 'multiply',
      }}
    >
      {text}
    </div>
  );
};

const Scene: React.FC<{beat: Beat}> = ({beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const numScale = spring({frame, fps, config: {damping: 9}});
  const fade = interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  // Screen shake on the opening stamp.
  const shake = beat.stamp && frame < 10 ? Math.sin(frame * 2.3) * (10 - frame) * 1.5 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake / 2}px)`}}>
      {beat.stamp ? <Stamp text={beat.stamp} /> : null}
      <div
        style={{
          position: 'absolute',
          top: 420,
          width: '100%',
          textAlign: 'center',
          fontFamily: 'Georgia, serif',
          fontSize: 200,
          fontWeight: 900,
          color: INK,
          transform: `scale(${numScale})`,
          opacity: fade,
        }}
      >
        {beat.on_screen}
      </div>
      <div style={{position: 'absolute', top: 780, width: '100%', display: 'flex', justifyContent: 'center', opacity: fade}}>
        <StickmanRig expression={beat.expression} />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 300,
          width: '100%',
          textAlign: 'center',
          fontFamily: '"Courier New", monospace',
          fontSize: 52,
          color: INK,
          padding: '0 60px',
          opacity: fade,
        }}
      >
        {beat.prop.toUpperCase()}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 160,
          left: 60,
          right: 60,
          textAlign: 'center',
          fontFamily: 'Arial Black, sans-serif',
          fontSize: 64,
          lineHeight: 1.2,
          color: INK,
          background: '#FFFDF7',
          border: `4px solid ${INK}`,
          padding: '24px 30px',
          opacity: fade,
        }}
      >
        {beat.narration}
      </div>
    </AbsoluteFill>
  );
};

export const VintageShort: React.FC<{story: Story}> = ({story}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <Grain />
      {story.beats.map((beat) => (
        <Sequence key={beat.start} from={Math.round(beat.start * fps)} durationInFrames={Math.round((beat.end - beat.start) * fps)}>
          <Scene beat={beat} />
        </Sequence>
      ))}
      <Audio src={staticFile('voice.mp3')} />
    </AbsoluteFill>
  );
};
