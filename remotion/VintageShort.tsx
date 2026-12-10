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
const CREAM = '#FFFDF7';
const MARBLE = '#EFE6D2';
const SOIL = '#8C6D46';
const SOIL_DARK = '#6B5232';

/* ------------------------------------------------------------------ */
/* Frame: animated film grain, scratches, vignette, double border      */
/* ------------------------------------------------------------------ */
const VintageFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = 0.08 + Math.sin(frame * 0.7) * 0.02 + Math.cos(frame * 1.9) * 0.015;
  const scratchX = (frame * 137) % 1000;
  return (
    <>
      <svg
        style={{position: 'absolute', inset: 0, opacity: 0.17, pointerEvents: 'none', mixBlendMode: 'multiply'}}
        width="100%"
        height="100%"
      >
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={frame % 7} stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
      </svg>
      {/* Film scratch */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: scratchX,
          width: 2,
          background: 'rgba(26,22,18,0.10)',
          opacity: frame % 9 < 3 ? 1 : 0,
          pointerEvents: 'none',
        }}
      />
      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(26,22,18,${0.42 + flicker}) 100%)`,
          pointerEvents: 'none',
          zIndex: 30,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 28,
          border: `6px solid ${INK}`,
          pointerEvents: 'none',
          zIndex: 31,
        }}
      >
        <div style={{position: 'absolute', inset: 10, border: `2px solid ${INK}`, opacity: 0.55}} />
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Props: multi-part, animated SVG illustrations                       */
/* ------------------------------------------------------------------ */
const Termite: React.FC<{x: number; y: number; phase: number; frame: number}> = ({x, y, phase, frame}) => {
  const w = Math.sin(frame * 0.9 + phase) * 3;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={1.8} strokeLinecap="round">
      <path d={`M -4 2 L ${-7 + w} 7 M 0 3 L ${w} 8 M 4 2 L ${7 - w} 7`} fill="none" />
      <ellipse cx={0} cy={0} rx={7} ry={4} fill="#E8C98A" />
      <circle cx={8} cy={-1} r={3.2} fill="#C98A3E" />
      <path d="M 10 -3 L 14 -6 M 10 0 L 14 1" fill="none" />
      <circle cx={9} cy={-2} r={0.9} fill={INK} stroke="none" />
    </g>
  );
};

const BankProp: React.FC<{frame: number}> = ({frame}) => {
  const shake = frame < 40 ? Math.sin(frame * 2.1) * 1.5 : Math.sin(frame * 0.5) * 0.6;
  const bricks = [0, 1, 2, 3, 4].map((i) => {
    const t = (frame * 3.2 + i * 52) % 250;
    return {x: 48 + i * 30 + Math.sin(i * 3) * 8, y: 100 + t, r: t * 1.4 + i * 40, o: t > 220 ? (250 - t) / 30 : 1};
  });
  return (
    <svg viewBox="0 0 220 260" width={340} height={400} style={{overflow: 'visible'}}>
      <g transform={`translate(${shake} 0)`} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {/* Steps */}
        <rect x={10} y={205} width={200} height={14} fill="#D5C09E" />
        <rect x={22} y={191} width={176} height={14} fill="#E0CDA8" />
        {/* Pediment */}
        <polygon points="110,22 18,76 202,76" fill="#E6D5B8" />
        <polygon points="110,40 50,72 170,72" fill="none" strokeWidth={2.5} />
        <circle cx={110} cy={58} r={8} fill={GOLD} strokeWidth={3} />
        <rect x={22} y={76} width={176} height={14} fill="#D5C09E" />
        {/* Marble pillars with flutes + cracks */}
        {[42, 92, 142].map((px, i) => (
          <g key={px}>
            <rect x={px} y={90} width={26} height={101} fill={MARBLE} />
            <line x1={px + 9} y1={96} x2={px + 9} y2={186} strokeWidth={1.8} opacity={0.5} />
            <line x1={px + 17} y1={96} x2={px + 17} y2={186} strokeWidth={1.8} opacity={0.5} />
            <rect x={px - 4} y={86} width={34} height={8} fill="#D5C09E" strokeWidth={3} />
            <rect x={px - 4} y={187} width={34} height={8} fill="#D5C09E" strokeWidth={3} />
            <path
              d={`M ${px + 13} 90 L ${px + 5} 118 L ${px + 20} 140 L ${px + 8} 172`}
              fill="none"
              stroke={CRIMSON}
              strokeWidth={interpolate(frame, [0, 25 + i * 8], [0, 4], {extrapolateRight: 'clamp'})}
            />
          </g>
        ))}
        <text x="110" y="214" textAnchor="middle" fontSize="15" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          FIRST NATIONAL BANK
        </text>
        {/* Padlocked door */}
        <rect x={98} y={150} width={24} height={41} fill="#8C6D46" strokeWidth={3} />
        {/* Closed sign */}
        <g transform={`rotate(${Math.sin(frame / 6) * 6} 110 130)`}>
          <rect x={86} y={112} width={48} height={24} fill={CREAM} strokeWidth={3} />
          <text x="110" y="129" textAnchor="middle" fontSize="11" fontWeight={900} fill={CRIMSON} stroke="none">
            CLOSED
          </text>
        </g>
      </g>
      {/* Falling bricks */}
      {bricks.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`} opacity={b.o}>
          <rect x={-9} y={-5} width={18} height={10} fill="#B5532E" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
};

const GoldProp: React.FC<{frame: number}> = ({frame}) => {
  const glint = (offset: number) => 0.6 + Math.abs(Math.sin((frame + offset) / 7)) * 0.9;
  const bar = (x: number, y: number, key: string) => (
    <g key={key}>
      <polygon points={`${x},${y} ${x + 80},${y} ${x + 64},${y - 28} ${x + 16},${y - 28}`} fill="#F2C94C" />
      <rect x={x} y={y} width={80} height={22} fill={GOLD} />
      <text x={x + 40} y={y + 16} textAnchor="middle" fontSize="11" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
        999 FINE
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 220 220" width={340} height={340} style={{overflow: 'visible'}}>
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {bar(20, 185, 'b1')}
        {bar(112, 185, 'b2')}
        {bar(66, 157, 'b3')}
        {/* Loose coins */}
        {[0, 1, 2].map((i) => {
          const bob = Math.sin(frame / 6 + i * 2) * 4;
          return (
            <g key={i} transform={`translate(${52 + i * 56} ${70 + bob + (i === 1 ? -18 : 0)})`}>
              <circle r={24} fill={GOLD} />
              <circle r={17} fill="#F2C94C" strokeWidth={2.5} />
              <text y={9} textAnchor="middle" fontSize="26" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
                $
              </text>
            </g>
          );
        })}
        {/* Glints */}
        {[[40, 40, 0], [182, 52, 9], [150, 120, 17]].map(([gx, gy, o], i) => (
          <g key={i} transform={`translate(${gx} ${gy}) scale(${glint(o)})`}>
            <path d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" fill={CREAM} strokeWidth={2.5} />
          </g>
        ))}
      </g>
    </svg>
  );
};

const JarProp: React.FC<{frame: number}> = ({frame}) => (
  <svg viewBox="0 0 220 240" width={340} height={370} style={{overflow: 'visible'}}>
    <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {/* Grass line */}
      <path d="M 5 62 L 215 62" stroke="#5E7B3A" strokeWidth={9} />
      {/* Cross-section soil */}
      <rect x={5} y={66} width={210} height={168} fill={SOIL} />
      {[[30, 90], [70, 215], [150, 100], [190, 200], [20, 170], [200, 140], [120, 220], [60, 130]].map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r={3 + (i % 3)} fill={SOIL_DARK} stroke="none" />
      ))}
      {/* Jar */}
      <rect x={78} y={90} width={64} height={16} rx={5} fill="#C4B08B" />
      <rect x={66} y={106} width={88} height={108} rx={20} fill={CREAM} fillOpacity={0.92} />
      <rect x={80} y={130} width={60} height={34} rx={3} fill="#C7D8B6" transform="rotate(-8 110 147)" />
      <text x="110" y="153" textAnchor="middle" fontSize="22" fontWeight={900} fill={INK} stroke="none">
        $$$
      </text>
      {/* Gnaw holes in the jar */}
      <circle cx={148} cy={170} r={6} fill={SOIL_DARK} strokeWidth={3} />
      {/* Termites crawling toward the jar */}
      {[0, 1, 2, 3].map((i) => {
        const x = ((frame * 1.6 + i * 55) % 230) - 10;
        const y = 188 + (i % 2) * 22;
        return <Termite key={i} x={x} y={y} phase={i * 1.7} frame={frame} />;
      })}
    </g>
  </svg>
);

const StockProp: React.FC<{frame: number}> = ({frame}) => {
  const tapeShift = (frame * 4) % 160;
  const arrowPulse = 1 + Math.sin(frame / 4) * 0.08;
  return (
    <svg viewBox="0 0 220 240" width={340} height={370} style={{overflow: 'visible'}}>
      <defs>
        <clipPath id="tapeClip">
          <rect x={14} y={188} width={192} height={28} />
        </clipPath>
      </defs>
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <rect x={20} y={20} width={180} height={150} rx={10} fill={CREAM} />
        {/* Grid */}
        {[55, 90, 125].map((gy) => (
          <line key={gy} x1={30} y1={gy} x2={190} y2={gy} strokeWidth={1.5} opacity={0.3} />
        ))}
        <polyline points="34,60 70,76 98,48 130,112 162,128 188,152" fill="none" stroke={CRIMSON} strokeWidth={7} />
        <g transform={`translate(188 152) scale(${arrowPulse}) translate(-188 -152)`}>
          <polygon points="196,158 168,156 184,134" fill={CRIMSON} stroke={CRIMSON} />
        </g>
        <text x="110" y="40" textAnchor="middle" fontSize="13" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          STOCK MARKET
        </text>
        {/* Ticker tape */}
        <rect x={14} y={188} width={192} height={28} fill={INK} />
        <g clipPath="url(#tapeClip)">
          <g transform={`translate(${-tapeShift} 0)`} stroke="none">
            {[0, 1, 2, 3].map((i) => (
              <text key={i} x={20 + i * 160} y={208} fontSize="15" fontWeight={900} fill={i % 2 ? CREAM : '#FF6A5C'} fontFamily="Courier, monospace">
                {i % 2 ? 'GM 12 ▼ RCA 41 ▼ ' : 'U.S.STEEL -38 ▼ DOW -12% ▼ '}
              </text>
            ))}
          </g>
        </g>
        {/* Paper tape curling off */}
        <path d={`M 206 202 Q 220 ${222 + Math.sin(frame / 5) * 6} 196 236`} fill="none" strokeWidth={3} stroke={CREAM} />
      </g>
    </svg>
  );
};

const LawProp: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const slam = spring({frame: frame - 10, fps, config: {damping: 7, stiffness: 240}});
  const sealScale = frame < 10 ? 0 : 2.4 - slam * 1.4;
  const sway = Math.sin(frame / 12) * 1.5;
  return (
    <svg viewBox="0 0 220 250" width={340} height={380} style={{overflow: 'visible'}}>
      <g transform={`rotate(${sway} 110 125)`} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {/* Scroll body with curled ends */}
        <rect x={38} y={34} width={144} height={178} fill={CREAM} />
        <ellipse cx={110} cy={34} rx={78} ry={12} fill="#E6D5B8" />
        <ellipse cx={110} cy={212} rx={78} ry={12} fill="#E6D5B8" />
        <text x="110" y="70" textAnchor="middle" fontSize="15" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          EXECUTIVE ORDER
        </text>
        <text x="110" y="88" textAnchor="middle" fontSize="13" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          NO. 6102
        </text>
        {[108, 124, 140, 156].map((ly, i) => (
          <line key={ly} x1={58} y1={ly} x2={i === 3 ? 120 : 162} y2={ly} strokeWidth={2.5} />
        ))}
        {/* Signature scribble */}
        <path d="M 62 186 q 10 -14 18 0 t 18 0 t 18 0" fill="none" strokeWidth={3} />
        {/* Wax seal slamming down */}
        <g transform={`translate(140 176) scale(${sealScale})`} opacity={frame < 10 ? 0 : 1}>
          <path
            d="M 0 -24 L 8 -18 L 18 -18 L 18 -8 L 26 0 L 18 8 L 18 18 L 8 18 L 0 26 L -8 18 L -18 18 L -18 8 L -26 0 L -18 -8 L -18 -18 L -8 -18 Z"
            fill={CRIMSON}
            strokeWidth={4}
          />
          <circle r={12} fill="none" stroke="#7A1209" strokeWidth={3} />
          <text y={6} textAnchor="middle" fontSize="16" fontWeight={900} fill="#7A1209" stroke="none">
            ★
          </text>
        </g>
      </g>
    </svg>
  );
};

const FlyingBill: React.FC<{i: number; frame: number}> = ({i, frame}) => {
  const t = frame / 30;
  const x = 40 + i * 60 + Math.sin(t * 2 + i * 1.4) * 18;
  const y = 80 + i * 22 + Math.cos(t * 2.4 + i) * 14 - (frame * 0.6) % 40;
  const rot = Math.sin(t * 3 + i) * 14 - 8;
  const flap = Math.sin(frame * 0.9 + i * 1.3);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {/* Wings */}
      <g transform={`scale(1 ${0.6 + flap * 0.5})`}>
        <path d="M -4 -14 Q -28 -42 -36 -14 Q -20 -22 -4 -14 Z" fill={CREAM} strokeWidth={3} />
        <path d="M 4 -14 Q 28 -42 36 -14 Q 20 -22 4 -14 Z" fill={CREAM} strokeWidth={3} />
      </g>
      <rect x={-34} y={-14} width={68} height={32} rx={4} fill="#D9E4C7" />
      <rect x={-28} y={-8} width={56} height={20} rx={2} fill="none" strokeWidth={2} />
      <circle cx={0} cy={2} r={8} fill="#BFD1A8" strokeWidth={2.5} />
      <text y={8} textAnchor="middle" fontSize="14" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
        $
      </text>
    </g>
  );
};

const CashProp: React.FC<{frame: number}> = ({frame}) => (
  <svg viewBox="0 0 220 220" width={340} height={340} style={{overflow: 'visible'}}>
    <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {[0, 1, 2].map((i) => (
        <FlyingBill key={i} i={i} frame={frame} />
      ))}
      {/* Dropped stack below */}
      <rect x={52} y={170} width={116} height={30} rx={4} fill="#D9E4C7" />
      <rect x={52} y={158} width={116} height={14} rx={4} fill="#BFD1A8" />
      <rect x={100} y={158} width={20} height={42} fill="#E6D5B8" />
    </g>
  </svg>
);

const PropIllustration: React.FC<{prop: string; scale?: number}> = ({prop, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = (prop || '').toLowerCase();
  const pop = spring({frame, fps, config: {damping: 9, mass: 0.7}});
  const float = Math.sin(frame / 7) * 8;
  const wobble = Math.sin(frame / 9) * 2.5;

  let art: React.ReactNode;
  if (p.includes('bank') || p.includes('vault') || p.includes('building') || p.includes('run')) {
    art = <BankProp frame={frame} />;
  } else if (p.includes('gold') || p.includes('coin') || p.includes('bullion') || p.includes('metal')) {
    art = <GoldProp frame={frame} />;
  } else if (p.includes('jar') || p.includes('dirt') || p.includes('bury') || p.includes('termite') || p.includes('hide')) {
    art = <JarProp frame={frame} />;
  } else if (p.includes('stock') || p.includes('crash') || p.includes('chart') || p.includes('market') || p.includes('ticker')) {
    art = <StockProp frame={frame} />;
  } else if (p.includes('law') || p.includes('ban') || p.includes('illegal') || p.includes('order') || p.includes('gov')) {
    art = <LawProp frame={frame} />;
  } else {
    art = <CashProp frame={frame} />;
  }

  return (
    <div
      style={{
        transform: `translateY(${float}px) rotate(${wobble}deg) scale(${pop * scale})`,
        filter: 'drop-shadow(8px 10px 0px rgba(26,22,18,0.22))',
      }}
    >
      {art}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Character: bowler-hat rubber-hose rig with squash & stretch         */
/* ------------------------------------------------------------------ */
const StickmanRig: React.FC<{expression: Expression; scale?: number}> = ({expression, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 9, mass: 0.65}});
  const blink = frame % 85 < 4 ? 0.1 : 1;

  // Continuous bounce with squash & stretch (squash on landing, stretch on the way up)
  const cycle = (frame / 5.5) % (Math.PI * 2);
  const lift = Math.abs(Math.sin(cycle));
  const bounce = -lift * 16;
  const sy = 1 + (lift - 0.5) * 0.09;
  const sx = 1 - (lift - 0.5) * 0.07;

  const tilt =
    expression === 'panicking'
      ? Math.sin(frame / 2.5) * 7
      : expression === 'scheming'
      ? 6
      : expression === 'broke'
      ? -5
      : Math.sin(frame / 10) * 2;

  const wave = Math.sin(frame / 3) * 18;
  const rub = Math.sin(frame / 2.2) * 6;
  const browBob = Math.sin(frame / 5) * 2;
  const jaw = 8 + Math.abs(Math.sin(frame / 4)) * 8;

  const renderArms = () => {
    switch (expression) {
      case 'panicking':
        // Hands clamped on head, shaking
        return (
          <>
            <path d={`M 60 112 Q 14 ${92 + wave * 0.3} ${27 + rub * 0.4} 50`} />
            <path d={`M 60 112 Q 106 ${92 - wave * 0.3} ${93 - rub * 0.4} 50`} />
            <circle cx={27 + rub * 0.4} cy={48} r={7} fill={CREAM} />
            <circle cx={93 - rub * 0.4} cy={48} r={7} fill={CREAM} />
          </>
        );
      case 'scheming':
        // Hands rubbing together
        return (
          <>
            <path d={`M 60 112 Q 32 130 ${54 + rub} 128`} />
            <path d={`M 60 112 Q 88 130 ${66 - rub} 128`} />
            <circle cx={54 + rub} cy={128} r={7} fill={CREAM} />
            <circle cx={66 - rub} cy={128} r={7} fill={CREAM} />
          </>
        );
      case 'shocked':
        // Arms flung wide, trembling
        return (
          <>
            <path d={`M 60 112 Q 28 ${92 + wave * 0.3} 12 74`} />
            <path d={`M 60 112 Q 92 ${92 - wave * 0.3} 108 74`} />
            <circle cx={12} cy={72} r={7} fill={CREAM} />
            <circle cx={108} cy={72} r={7} fill={CREAM} />
          </>
        );
      case 'smug':
        // Hands on hips, elbows out
        return (
          <>
            <path d="M 60 112 Q 14 118 44 150" />
            <path d="M 60 112 Q 106 118 76 150" />
            <circle cx={44} cy={150} r={6} fill={CREAM} />
            <circle cx={76} cy={150} r={6} fill={CREAM} />
          </>
        );
      case 'broke':
      default:
        // Slumped shoulders + pockets turned inside-out
        return (
          <>
            <path d="M 60 114 Q 40 134 36 164" />
            <path d="M 60 114 Q 80 134 84 164" />
            <circle cx={36} cy={164} r={6} fill={CREAM} />
            <circle cx={84} cy={164} r={6} fill={CREAM} />
            <path d="M 48 150 Q 24 152 28 170 Q 44 168 52 158 Z" fill={CREAM} strokeWidth={3} />
            <path d="M 72 150 Q 96 152 92 170 Q 76 168 68 158 Z" fill={CREAM} strokeWidth={3} />
          </>
        );
    }
  };

  const renderFace = () => {
    switch (expression) {
      case 'panicking':
        return (
          <>
            <path d={`M 38 ${42 + browBob} L 52 ${36 - browBob}`} strokeWidth={4} />
            <path d={`M 82 ${42 + browBob} L 68 ${36 - browBob}`} strokeWidth={4} />
            <circle cx={47} cy={52} r={8} fill={CREAM} strokeWidth={3} />
            <circle cx={73} cy={52} r={8} fill={CREAM} strokeWidth={3} />
            <circle cx={47 + Math.sin(frame) * 1.5} cy={52} r={3} fill={INK} />
            <circle cx={73 + Math.sin(frame) * 1.5} cy={52} r={3} fill={INK} />
            <path d="M 46 74 Q 53 64 60 74 Q 67 64 74 74 Q 60 90 46 74 Z" fill={CRIMSON} strokeWidth={3} />
            {/* Flying sweat drops */}
            {[0, 1, 2].map((i) => {
              const t = (frame * 2 + i * 9) % 30;
              return (
                <path
                  key={i}
                  d="M 0 -6 Q 5 2 0 6 Q -5 2 0 -6 Z"
                  transform={`translate(${i % 2 ? 104 + t * 0.4 : 16 - t * 0.4} ${34 + t})`}
                  fill="#7CC6FE"
                  stroke={INK}
                  strokeWidth={2}
                  opacity={1 - t / 34}
                />
              );
            })}
          </>
        );
      case 'scheming':
        return (
          <>
            <path d={`M 38 ${38 + browBob * 0.5} L 54 46`} strokeWidth={4.5} />
            <path d={`M 82 ${38 + browBob * 0.5} L 66 46`} strokeWidth={4.5} />
            <g transform={`translate(60 53) scale(1 ${blink}) translate(-60 -53)`}>
              <circle cx={47 + Math.sin(frame / 8) * 2} cy={53} r={5} fill={INK} />
              <circle cx={73 + Math.sin(frame / 8) * 2} cy={53} r={5} fill={INK} />
            </g>
            <path d="M 44 68 Q 60 84 78 65" strokeWidth={4} />
            <path d="M 52 72 L 52 76 M 60 74 L 60 78 M 68 72 L 68 76" strokeWidth={2.5} />
          </>
        );
      case 'shocked':
        return (
          <>
            <path d={`M 38 ${34 - Math.abs(browBob)} Q 47 ${26 - Math.abs(browBob)} 55 34`} strokeWidth={4} />
            <path d={`M 65 34 Q 73 ${26 - Math.abs(browBob)} 82 ${34 - Math.abs(browBob)}`} strokeWidth={4} />
            <circle cx={47} cy={50} r={10} fill={CREAM} strokeWidth={3.5} />
            <circle cx={73} cy={50} r={10} fill={CREAM} strokeWidth={3.5} />
            <circle cx={47} cy={50} r={3} fill={INK} />
            <circle cx={73} cy={50} r={3} fill={INK} />
            {/* Jaw dropping open */}
            <path d={`M 46 70 L 74 70 L 70 ${70 + jaw} Q 60 ${78 + jaw} 50 ${70 + jaw} Z`} fill={CRIMSON} strokeWidth={3.5} />
            <path d="M 52 70 L 52 75 M 60 70 L 60 75 M 68 70 L 68 75" strokeWidth={2} stroke={CREAM} />
          </>
        );
      case 'smug':
        return (
          <>
            <path d={`M 38 ${40 + browBob * 0.4} L 54 43`} strokeWidth={4} />
            <path d={`M 66 43 L 82 ${38 + browBob * 0.4}`} strokeWidth={4} />
            <text x="47" y="59" textAnchor="middle" fontSize="20" fontWeight={900} fill={CRIMSON} stroke="none" fontFamily="Georgia, serif" transform={`rotate(${Math.sin(frame / 6) * 8} 47 52)`}>
              $
            </text>
            <text x="73" y="59" textAnchor="middle" fontSize="20" fontWeight={900} fill={CRIMSON} stroke="none" fontFamily="Georgia, serif" transform={`rotate(${-Math.sin(frame / 6) * 8} 73 52)`}>
              $
            </text>
            <path d="M 45 70 Q 62 82 77 66" strokeWidth={4} />
          </>
        );
      case 'broke':
      default:
        return (
          <>
            <path d={`M 38 ${45 + browBob * 0.5} L 53 39`} strokeWidth={4} />
            <path d={`M 82 ${45 + browBob * 0.5} L 67 39`} strokeWidth={4} />
            <g transform={`translate(60 54) scale(1 ${blink}) translate(-60 -54)`}>
              <circle cx={47} cy={55} r={5} fill={INK} />
              <circle cx={73} cy={55} r={5} fill={INK} />
            </g>
            <path d="M 45 78 Q 60 64 75 78" strokeWidth={4} />
            {/* Tear */}
            <path d={`M 40 ${62 + ((frame * 1.5) % 16)} q 3 4 0 7 q -3 -3 0 -7`} fill="#7CC6FE" strokeWidth={1.5} />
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
        transform: `translateY(${bounce}px) rotate(${tilt}deg) scale(${(0.82 + pop * 0.18) * scale * sx}, ${(0.82 + pop * 0.18) * scale * sy})`,
        transformOrigin: '50% 95%',
        overflow: 'visible',
      }}
    >
      <ellipse cx={60} cy={208} rx={36 - lift * 6} ry={8 - lift} fill="rgba(26,22,18,0.22)" />
      <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Bowler hat */}
        <ellipse cx={60} cy={26} rx={34} ry={7} fill={INK} />
        <path d="M 40 26 Q 40 -2 60 -2 Q 80 -2 80 26 Z" fill={INK} />
        <rect x={40} y={17} width={40} height={5} fill={CRIMSON} stroke="none" />
        {/* Head */}
        <circle cx={60} cy={58} r={32} fill={CREAM} />
        {/* Bow tie + body */}
        <path d="M 60 90 Q 57 122 60 150" />
        <path d="M 52 96 L 68 96 L 52 104 L 68 104 Z" fill={CRIMSON} strokeWidth={2.5} />
        {/* Rubber-hose legs */}
        <path d="M 60 150 Q 44 178 36 204" />
        <path d="M 60 150 Q 76 178 84 204" />
        <ellipse cx={30} cy={204} rx={12} ry={6} fill={INK} />
        <ellipse cx={90} cy={204} rx={12} ry={6} fill={INK} />
        {renderArms()}
        {renderFace()}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Stamp + captions                                                    */
/* ------------------------------------------------------------------ */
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
        transform: `rotate(-5deg) scale(${2.1 - slam * 1.1})`,
        opacity: Math.min(1, slam * 1.5),
        zIndex: 10,
      }}
    >
      {text}
    </div>
  );
};

// Split into 2-3 word chunks (never a lone single word).
const chunkWords = (words: string[]): string[][] => {
  const chunks: string[][] = [];
  let i = 0;
  while (i < words.length) {
    const remaining = words.length - i;
    const take = remaining === 4 ? 2 : remaining <= 3 ? remaining : 3;
    chunks.push(words.slice(i, i + take));
    i += take;
  }
  return chunks;
};

const KaraokeCaptions: React.FC<{text: string; durationInFrames: number}> = ({text, durationInFrames}) => {
  const frame = useCurrentFrame();
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  // Each word gets time proportional to its length (longer words are spoken longer)
  const weights = words.map((w) => Math.max(2, w.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, durationInFrames)));
  let acc = 0;
  let activeWord = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i] / totalWeight;
    if (progress < acc) {
      activeWord = i;
      break;
    }
  }

  const chunks = chunkWords(words);
  let offset = 0;
  let chunkIdx = 0;
  for (let c = 0; c < chunks.length; c++) {
    if (activeWord < offset + chunks[c].length) {
      chunkIdx = c;
      break;
    }
    offset += chunks[c].length;
  }
  const local = activeWord - offset;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 130,
        left: 60,
        right: 60,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 20,
      }}
    >
      <div style={{display: 'flex', gap: 22, flexWrap: 'wrap', justifyContent: 'center'}}>
        {chunks[chunkIdx].map((w, idx) => {
          const hot = idx === local;
          return (
            <span
              key={`${chunkIdx}-${idx}`}
              style={{
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontSize: 96,
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: hot ? CRIMSON : CREAM,
                WebkitTextStroke: `10px ${INK}`,
                paintOrder: 'stroke fill',
                textShadow: `6px 6px 0 ${INK}`,
                transform: hot ? 'scale(1.12) rotate(-2deg)' : 'scale(1)',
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

/* ------------------------------------------------------------------ */
/* Scene: alternating layouts + Ken Burns camera                       */
/* ------------------------------------------------------------------ */
const Scene: React.FC<{beat: Beat; index: number; durationInFrames: number}> = ({beat, index, durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const mode = index % 3; // 0: char L / prop R, 1: prop L / char R, 2: close-up
  const numScale = spring({frame, fps, config: {damping: 9}});
  const fade = interpolate(frame, [0, 5], [0, 1], {extrapolateRight: 'clamp'});

  // Ken Burns push-in; close-up layouts push in harder
  const from = mode === 2 ? 1.1 : 1.0;
  const to = mode === 2 ? 1.2 : 1.08;
  const zoom = interpolate(frame, [0, durationInFrames], [from, to], {extrapolateRight: 'clamp'});
  // Pan slightly in the direction of the layout
  const pan = interpolate(frame, [0, durationInFrames], [0, mode === 1 ? 18 : -18], {extrapolateRight: 'clamp'});

  const slide = spring({frame, fps, config: {damping: 14, stiffness: 140}});
  const enterX = (1 - slide) * (mode === 1 ? -160 : 160);

  const shake = beat.stamp ? Math.sin(frame * 2.3) * Math.max(0, 14 - frame) * 1.2 : 0;

  const stageStyle: React.CSSProperties = {
    position: 'absolute',
    top: 520,
    left: 50,
    right: 50,
    height: 820,
    display: 'flex',
    alignItems: 'center',
    opacity: fade,
    transform: `translateX(${enterX}px)`,
  };

  let stage: React.ReactNode;
  if (mode === 0) {
    stage = (
      <div style={{...stageStyle, justifyContent: 'space-around'}}>
        <StickmanRig expression={beat.expression} />
        <PropIllustration prop={beat.prop} />
      </div>
    );
  } else if (mode === 1) {
    stage = (
      <div style={{...stageStyle, justifyContent: 'space-around'}}>
        <PropIllustration prop={beat.prop} />
        <StickmanRig expression={beat.expression} />
      </div>
    );
  } else {
    // Dramatic close-up: big character, prop peeking in from the corner
    stage = (
      <div style={{...stageStyle, justifyContent: 'center'}}>
        <StickmanRig expression={beat.expression} scale={1.18} />
        <div style={{position: 'absolute', right: -10, top: 30}}>
          <PropIllustration prop={beat.prop} scale={0.62} />
        </div>
      </div>
    );
  }

  return (
    <AbsoluteFill style={{transform: `translate(${shake + pan}px, ${shake / 2}px) scale(${zoom})`}}>
      {beat.stamp ? <Stamp text={beat.stamp} /> : null}

      {/* Big 1930s stat headline (short stat only, never the narration) */}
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
          transform: `scale(${numScale}) rotate(${(index % 2 ? 1 : -1) * 1.5}deg)`,
          opacity: fade,
        }}
      >
        {beat.on_screen}
      </div>

      {stage}

      <KaraokeCaptions text={beat.narration} durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

export const VintageShort: React.FC<{story: Story}> = ({story}) => {
  const {fps, durationInFrames: totalFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      {story.beats.map((beat, idx) => {
        const startFrame = Math.round(beat.start * fps);
        const isLast = idx === story.beats.length - 1;
        const rawDuration = Math.max(15, Math.round((beat.end - beat.start) * fps));
        const dur = isLast ? Math.max(rawDuration, totalFrames - startFrame) : rawDuration;
        return (
          <Sequence key={`${idx}-${beat.start}`} from={startFrame} durationInFrames={dur}>
            <Scene beat={beat} index={idx} durationInFrames={dur} />
          </Sequence>
        );
      })}
      <VintageFrame />
      <Audio src={staticFile('voice.mp3')} />
    </AbsoluteFill>
  );
};
