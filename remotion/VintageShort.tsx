import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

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
export const GOLD = '#D4A017';

const VintageFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = 0.08 + Math.sin(frame * 0.7) * 0.02 + Math.cos(frame * 1.9) * 0.015;
  return (
    <>
      <svg
        style={{position: 'absolute', inset: 0, opacity: 0.14, pointerEvents: 'none'}}
        width="100%"
        height="100%"
      >
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 28,
          border: `6px solid ${INK}`,
          boxShadow: `inset 0 0 140px rgba(26, 22, 18, ${0.22 + flicker})`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 10,
            border: `2px solid ${INK}`,
            opacity: 0.55,
          }}
        />
      </div>
    </>
  );
};

const PropIllustration: React.FC<{prop: string}> = ({prop}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = (prop || '').toLowerCase();
  const pop = spring({frame, fps, config: {damping: 9, mass: 0.7}});
  const float = Math.sin(frame / 7) * 8;
  const wobble = Math.sin(frame / 5) * 4;

  const renderSvg = () => {
    if (p.includes('bank') || p.includes('vault') || p.includes('building')) {
      return (
        <svg viewBox="0 0 220 220" width={340} height={340}>
          <g stroke={INK} strokeWidth={6} fill="#FFFDF7" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="110,25 20,75 200,75" fill="#E6D5B8" />
            <rect x={35} y={75} width={150} height={105} />
            <rect x={50} y={85} width={18} height={85} fill="#E6D5B8" />
            <rect x={101} y={85} width={18} height={85} fill="#E6D5B8" />
            <rect x={152} y={85} width={18} height={85} fill="#E6D5B8" />
            <rect x={20} y={180} width={180} height={18} fill="#D5C09E" />
            <text x="110" y="64" textAnchor="middle" fontSize="22" fontWeight="900" fill={INK} stroke="none" fontFamily="Georgia, serif">
              BANK
            </text>
            {/* Crack line */}
            <path d="M 110 75 L 98 110 L 118 135 L 104 180" stroke={CRIMSON} strokeWidth={5} fill="none" />
          </g>
        </svg>
      );
    }

    if (p.includes('gold') || p.includes('coin') || p.includes('bullion') || p.includes('metal')) {
      return (
        <svg viewBox="0 0 220 220" width={340} height={340}>
          <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <polygon points="40,165 65,120 135,120 155,165" fill={GOLD} />
            <polygon points="85,135 110,90 175,90 195,135" fill="#F2C94C" />
            <circle cx={68} cy={82} r={30} fill={GOLD} />
            <text x="68" y="92" textAnchor="middle" fontSize="34" fontWeight="900" fill={INK} stroke="none" fontFamily="Georgia, serif">
              $
            </text>
            {/* Sparkles */}
            <path d="M 155 45 L 155 75 M 140 60 L 170 60" stroke={CRIMSON} strokeWidth={5} />
            <path d="M 35 110 L 35 130 M 25 120 L 45 120" stroke={INK} strokeWidth={4} />
          </g>
        </svg>
      );
    }

    if (p.includes('jar') || p.includes('dirt') || p.includes('bury') || p.includes('termite') || p.includes('hide')) {
      return (
        <svg viewBox="0 0 220 220" width={340} height={340}>
          <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <rect x={65} y={32} width={90} height={22} rx={6} fill="#C4B08B" />
            <rect x={52} y={54} width={116} height={132} rx={24} fill="#FFFDF7" />
            {/* Bills inside */}
            <rect x={72} y={85} width={76} height={42} rx={4} fill="#C7D8B6" transform="rotate(-8 110 106)" />
            <text x="110" y="114" textAnchor="middle" fontSize="28" fontWeight="900" fill={INK} stroke="none">
              $$$
            </text>
            {/* Dirt mound */}
            <path d="M 20 192 Q 110 155 200 192 Z" fill="#8C6D46" />
          </g>
        </svg>
      );
    }

    if (p.includes('stock') || p.includes('crash') || p.includes('chart') || p.includes('market') || p.includes('ticker')) {
      return (
        <svg viewBox="0 0 220 220" width={340} height={340}>
          <g stroke={INK} strokeWidth={6} fill="#FFFDF7" strokeLinecap="round" strokeLinejoin="round">
            <rect x={25} y={30} width={170} height={150} rx={10} />
            <polyline points="42,65 82,82 108,58 142,135 178,162" fill="none" stroke={CRIMSON} strokeWidth={8} />
            <polygon points="182,166 160,164 176,144" fill={CRIMSON} stroke={CRIMSON} />
          </g>
        </svg>
      );
    }

    if (p.includes('law') || p.includes('ban') || p.includes('illegal') || p.includes('order') || p.includes('gov')) {
      return (
        <svg viewBox="0 0 220 220" width={340} height={340}>
          <g stroke={INK} strokeWidth={6} fill="#FFFDF7" strokeLinecap="round" strokeLinejoin="round">
            <rect x={42} y={28} width={136} height={164} rx={6} />
            <line x1={65} y1={65} x2={155} y2={65} />
            <line x1={65} y1={95} x2={155} y2={95} />
            <line x1={65} y1={125} x2={125} y2={125} />
            <circle cx={140} cy={152} r={24} fill={CRIMSON} stroke={CRIMSON} />
          </g>
        </svg>
      );
    }

    // Default: Animated 1930s Cash Stack
    return (
      <svg viewBox="0 0 220 220" width={340} height={340}>
        <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <rect x={30} y={70} width={160} height={85} rx={8} fill="#D9E4C7" transform="rotate(-5 110 112)" />
          <rect x={30} y={82} width={160} height={85} rx={8} fill="#FFFDF7" />
          <rect x={92} y={82} width={36} height={85} fill="#E6D5B8" />
          <circle cx={110} cy={124} r={22} fill="#D9E4C7" />
          <text x="110" y="134" textAnchor="middle" fontSize="32" fontWeight="900" fill={INK} stroke="none" fontFamily="Georgia, serif">
            $
          </text>
        </g>
      </svg>
    );
  };

  return (
    <div
      style={{
        transform: `translateY(${float}px) rotate(${wobble}deg) scale(${pop})`,
        filter: 'drop-shadow(8px 10px 0px rgba(26,22,18,0.22))',
      }}
    >
      {renderSvg()}
    </div>
  );
};

const StickmanRig: React.FC<{expression: Expression}> = ({expression}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 9, mass: 0.65}});
  const blink = frame % 85 < 4 ? 0.1 : 1;
  const bounce = Math.abs(Math.sin(frame / 5)) * -14;
  const tilt =
    expression === 'panicking'
      ? Math.sin(frame / 2.5) * 7
      : expression === 'scheming'
      ? 6
      : expression === 'broke'
      ? -5
      : Math.sin(frame / 10) * 2;

  const wave = Math.sin(frame / 3) * 18;
  const rub = Math.sin(frame / 2.5) * 6;

  // Rubber-hose arms per expression
  const renderArms = () => {
    switch (expression) {
      case 'panicking':
        // Hands up near head in panic
        return (
          <>
            <path d={`M 60 112 Q 20 ${95 + wave * 0.4} 26 56`} />
            <path d={`M 60 112 Q 100 ${95 - wave * 0.4} 94 56`} />
            <circle cx={26} cy={54} r={6} fill="#FFFDF7" />
            <circle cx={94} cy={54} r={6} fill="#FFFDF7" />
          </>
        );
      case 'scheming':
        // Hands together rubbing in front
        return (
          <>
            <path d={`M 60 112 Q 34 128 ${54 + rub} 126`} />
            <path d={`M 60 112 Q 86 128 ${66 + rub} 126`} />
            <circle cx={60 + rub} cy={126} r={7} fill="#FFFDF7" />
          </>
        );
      case 'shocked':
        // Arms flung wide open
        return (
          <>
            <path d={`M 60 112 Q 28 ${92 + wave * 0.3} 14 78`} />
            <path d={`M 60 112 Q 92 ${92 - wave * 0.3} 106 78`} />
            <circle cx={14} cy={78} r={6} fill="#FFFDF7" />
            <circle cx={106} cy={78} r={6} fill="#FFFDF7" />
          </>
        );
      case 'smug':
        // Hands on hips / confident chest
        return (
          <>
            <path d="M 60 112 Q 24 122 44 146" />
            <path d="M 60 112 Q 96 122 76 146" />
            <circle cx={44} cy={146} r={6} fill="#FFFDF7" />
            <circle cx={76} cy={146} r={6} fill="#FFFDF7" />
          </>
        );
      case 'broke':
      default:
        // Slumped arms + empty white pockets sticking out
        return (
          <>
            <path d="M 60 114 Q 36 136 32 162" />
            <path d="M 60 114 Q 84 136 88 162" />
            <circle cx={32} cy={162} r={6} fill="#FFFDF7" />
            <circle cx={88} cy={162} r={6} fill="#FFFDF7" />
            {/* Empty pockets */}
            <path d="M 48 152 Q 26 154 30 168 Q 44 166 50 156" fill="#FFFDF7" strokeWidth={3} />
            <path d="M 72 152 Q 94 154 90 168 Q 76 166 70 156" fill="#FFFDF7" strokeWidth={3} />
          </>
        );
    }
  };

  const renderFace = () => {
    switch (expression) {
      case 'panicking':
        return (
          <>
            {/* Worried slanted brows */}
            <path d="M 38 42 L 52 36" strokeWidth={4} />
            <path d="M 82 42 L 68 36" strokeWidth={4} />
            {/* Wide terrified eyes */}
            <circle cx={47} cy={52} r={8} fill="#FFFDF7" strokeWidth={3} />
            <circle cx={73} cy={52} r={8} fill="#FFFDF7" strokeWidth={3} />
            <circle cx={47} cy={52} r={3} fill={INK} />
            <circle cx={73} cy={52} r={3} fill={INK} />
            {/* Wavy screaming mouth */}
            <path d="M 46 74 Q 53 64 60 74 Q 67 64 74 74 Q 60 88 46 74 Z" fill={CRIMSON} strokeWidth={3} />
            {/* Flying sweat drops */}
            <circle cx={18} cy={38 + (frame % 12)} r={4} fill="#7CC6FE" stroke={INK} strokeWidth={2.5} />
            <circle cx={102} cy={44 + ((frame + 6) % 12)} r={4} fill="#7CC6FE" stroke={INK} strokeWidth={2.5} />
          </>
        );
      case 'scheming':
        return (
          <>
            {/* Evil V eyebrows */}
            <path d="M 38 38 L 54 46" strokeWidth={4.5} />
            <path d="M 82 38 L 66 46" strokeWidth={4.5} />
            <g transform={`translate(60 53) scale(1 ${blink}) translate(-60 -53)`}>
              <circle cx={47} cy={53} r={5} fill={INK} />
              <circle cx={73} cy={53} r={5} fill={INK} />
            </g>
            {/* Sly grin */}
            <path d="M 44 68 Q 60 84 78 65" strokeWidth={4} />
            <path d="M 52 72 L 52 76 M 60 74 L 60 78 M 68 72 L 68 76" strokeWidth={2.5} />
          </>
        );
      case 'shocked':
        return (
          <>
            {/* High raised brows */}
            <path d="M 38 34 Q 47 26 55 34" strokeWidth={4} />
            <path d="M 65 34 Q 73 26 82 34" strokeWidth={4} />
            <circle cx={47} cy={50} r={9} fill="#FFFDF7" strokeWidth={3.5} />
            <circle cx={73} cy={50} r={9} fill="#FFFDF7" strokeWidth={3.5} />
            <circle cx={47} cy={50} r={3.5} fill={INK} />
            <circle cx={73} cy={50} r={3.5} fill={INK} />
            {/* Huge O mouth */}
            <ellipse cx={60} cy={74} rx={10} ry={13} fill={CRIMSON} strokeWidth={3.5} />
          </>
        );
      case 'smug':
        return (
          <>
            <path d="M 38 40 L 54 43" strokeWidth={4} />
            <path d="M 66 43 L 82 38" strokeWidth={4} />
            {/* Dollar sign eyes */}
            <text x="47" y="59" textAnchor="middle" fontSize="20" fontWeight="900" fill={CRIMSON} stroke="none" fontFamily="Georgia, serif">
              $
            </text>
            <text x="73" y="59" textAnchor="middle" fontSize="20" fontWeight="900" fill={CRIMSON} stroke="none" fontFamily="Georgia, serif">
              $
            </text>
            <path d="M 45 70 Q 62 82 77 66" strokeWidth={4} />
          </>
        );
      case 'broke':
      default:
        return (
          <>
            <path d="M 38 45 L 53 39" strokeWidth={4} />
            <path d="M 82 45 L 67 39" strokeWidth={4} />
            <g transform={`translate(60 54) scale(1 ${blink}) translate(-60 -54)`}>
              <circle cx={47} cy={54} r={5} fill={INK} />
              <circle cx={73} cy={54} r={5} fill={INK} />
            </g>
            {/* Sad frown */}
            <path d="M 45 78 Q 60 64 75 78" strokeWidth={4} />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 220"
      width={440}
      height={800}
      style={{
        transform: `translateY(${bounce}px) rotate(${tilt}deg) scale(${0.82 + pop * 0.18})`,
        overflow: 'visible',
      }}
    >
      {/* Floor shadow */}
      <ellipse cx={60} cy={208} rx={36} ry={8} fill="rgba(26,22,18,0.22)" />
      <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* 1930s Hat */}
        <ellipse cx={60} cy={22} rx={34} ry={7} fill={INK} />
        <rect x={42} y={6} width={36} height={16} rx={3} fill={INK} />
        <rect x={42} y={16} width={36} height={4} fill={CRIMSON} stroke="none" />
        {/* Head */}
        <circle cx={60} cy={56} r={34} fill="#FFFDF7" />
        {/* Spine */}
        <path d="M 60 90 Q 57 122 60 150" />
        {/* Rubber-hose Legs */}
        <path d="M 60 150 Q 44 178 36 204" />
        <path d="M 60 150 Q 76 178 84 204" />
        {/* 1930s Oversized Shoes */}
        <ellipse cx={30} cy={204} rx={12} ry={6} fill={INK} />
        <ellipse cx={90} cy={204} rx={12} ry={6} fill={INK} />
        {renderArms()}
        {renderFace()}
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
        top: 90,
        left: 0,
        right: 0,
        margin: '0 auto',
        width: 'fit-content',
        padding: '14px 28px',
        border: `8px solid ${CRIMSON}`,
        background: 'rgba(255, 253, 247, 0.85)',
        color: CRIMSON,
        fontFamily: 'Georgia, serif',
        fontSize: 64,
        fontWeight: 900,
        letterSpacing: 4,
        transform: `rotate(-5deg) scale(${1.5 - slam * 0.5})`,
        opacity: Math.min(1, slam * 1.5),
        zIndex: 10,
      }}
    >
      {text}
    </div>
  );
};

const KaraokeCaptions: React.FC<{text: string; durationInFrames: number}> = ({
  text,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const chunkSize = 3;
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }

  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, durationInFrames)));
  const activeChunkIdx = Math.floor(progress * chunks.length);
  const currentWords = chunks[activeChunkIdx] || chunks[0];

  const chunkFrames = durationInFrames / chunks.length;
  const frameInChunk = frame - activeChunkIdx * chunkFrames;
  const wordIndexInChunk = Math.floor(
    (frameInChunk / Math.max(1, chunkFrames)) * currentWords.length
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 120,
        left: 60,
        right: 60,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 20,
      }}
    >
      <div
        style={{
          background: '#FFFDF7',
          border: `5px solid ${INK}`,
          boxShadow: `8px 8px 0px ${INK}`,
          padding: '18px 34px',
          display: 'flex',
          gap: 18,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {currentWords.map((w, idx) => {
          const isHighlighted = idx === wordIndexInChunk;
          return (
            <span
              key={`${activeChunkIdx}-${idx}`}
              style={{
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontSize: 64,
                letterSpacing: 1,
                textTransform: 'uppercase',
                color: isHighlighted ? CRIMSON : INK,
                transform: isHighlighted ? 'scale(1.08)' : 'scale(1)',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Scene: React.FC<{beat: Beat; durationInFrames: number}> = ({beat, durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const numScale = spring({frame, fps, config: {damping: 9}});
  const fade = interpolate(frame, [0, 5], [0, 1], {extrapolateRight: 'clamp'});
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.05], {extrapolateRight: 'clamp'});
  const shake = beat.stamp && frame < 10 ? Math.sin(frame * 2.3) * (10 - frame) * 1.5 : 0;

  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake / 2}px) scale(${zoom})`}}>
      {beat.stamp ? <Stamp text={beat.stamp} /> : null}

      {/* Big 1930s Stat Headline */}
      <div
        style={{
          position: 'absolute',
          top: beat.stamp ? 235 : 140,
          left: 60,
          right: 60,
          textAlign: 'center',
          fontFamily: 'Georgia, serif',
          fontSize: beat.on_screen.length > 10 ? 110 : 155,
          lineHeight: 0.95,
          fontWeight: 900,
          color: INK,
          transform: `scale(${numScale})`,
          opacity: fade,
        }}
      >
        {beat.on_screen}
      </div>

      {/* Stage: Stickman + Illustrated 1930s Prop Side-by-Side */}
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 50,
          right: 50,
          height: 820,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          opacity: fade,
        }}
      >
        <StickmanRig expression={beat.expression} />
        <PropIllustration prop={beat.prop} />
      </div>

      {/* Punchy 3-word synced captions */}
      <KaraokeCaptions text={beat.narration} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

export const VintageShort: React.FC<{story: Story}> = ({story}) => {
  const {fps, durationInFrames: totalFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <VintageFrame />
      {story.beats.map((beat, idx) => {
        const startFrame = Math.round(beat.start * fps);
        const isLast = idx === story.beats.length - 1;
        const rawDuration = Math.max(15, Math.round((beat.end - beat.start) * fps));
        const dur = isLast ? Math.max(rawDuration, totalFrames - startFrame) : rawDuration;
        return (
          <Sequence key={`${idx}-${beat.start}`} from={startFrame} durationInFrames={dur}>
            <Scene beat={beat} durationInFrames={dur} />
          </Sequence>
        );
      })}
      <Audio src={staticFile('voice.mp3')} />
    </AbsoluteFill>
  );
};
