import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import storyData from "../public/story.json";

interface Beat {
  narration: string;
  stamp?: string;
  imageFile: string;
  audioFile: string;
  startFrame: number;
  durationFrames: number;
}

const BeatScene: React.FC<{ beat: Beat; index: number }> = ({ beat, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(1, beat.durationFrames);

  // Alternate camera motion per beat (push-in vs pull-out + slight pan)
  const zoomIn = index % 2 === 0;
  const baseScale = interpolate(
    frame,
    [0, dur],
    zoomIn ? [1.03, 1.15] : [1.15, 1.03],
    { extrapolateRight: "clamp" }
  );

  // Subtle 1930s rubber-hose rhythmic bounce
  const bounceY = Math.sin((frame / fps) * Math.PI * 3.2) * 5;
  const panX = interpolate(
    frame,
    [0, dur],
    index % 2 === 0 ? [-14, 14] : [14, -14],
    { extrapolateRight: "clamp" }
  );

  // Spring stamp slam + screen shake on first 8 frames
  const stampScale = spring({
    frame,
    fps,
    config: { damping: 11, stiffness: 180, mass: 0.8 },
  });
  const shakeX =
    frame < 8 ? Math.sin(frame * 2.5) * (8 - frame) * 1.6 : 0;

  // Synced 3-word karaoke chunks across exact beat duration
  const words = beat.narration.trim().split(/\s+/);
  const progress = Math.min(0.999, frame / dur);
  const activeWordIdx = Math.floor(progress * words.length);
  const chunkIndex = Math.floor(activeWordIdx / 3);
  const chunkWords = words.slice(chunkIndex * 3, chunkIndex * 3 + 3);
  const localActive = activeWordIdx % 3;

  // Subtle 1930s film gate flicker
  const flickerOpacity = 0.04 + ((frame * 7) % 5) * 0.012;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F3E8D2",
        overflow: "hidden",
        transform: `translateX(${shakeX}px)`,
      }}
    >
      <Audio src={staticFile(beat.audioFile)} />

      {/* 1930s Rubber-Hose Cartoon Scene */}
      <Img
        src={staticFile(beat.imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${baseScale}) translate(${panX}px, ${bounceY}px)`,
        }}
      />

      {/* Vintage vignette + double ink frame */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 130px rgba(24, 17, 10, 0.72)",
          border: "14px solid #1A1410",
          pointerEvents: "none",
        }}
      />

      {/* Film grain & projector flicker */}
      <AbsoluteFill
        style={{
          backgroundColor: `rgba(255, 244, 214, ${flickerOpacity})`,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      {/* Crimson 1930s Ink Stamp */}
      {beat.stamp && (
        <div
          style={{
            position: "absolute",
            top: 90,
            right: index % 2 === 0 ? 54 : undefined,
            left: index % 2 === 1 ? 54 : undefined,
            transform: `scale(${stampScale}) rotate(${index % 2 === 0 ? -6 : 6}deg)`,
            border: "6px solid #B81D13",
            backgroundColor: "rgba(243, 232, 210, 0.92)",
            color: "#B81D13",
            padding: "10px 24px",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 3,
            textTransform: "uppercase",
            boxShadow: "6px 6px 0px #1A1410",
          }}
        >
          {beat.stamp}
        </div>
      )}

      {/* Synced 3-Word Karaoke Captions */}
      <div
        style={{
          position: "absolute",
          bottom: 150,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 14,
          backgroundColor: "rgba(26, 20, 16, 0.88)",
          border: "4px solid #F3E8D2",
          borderRadius: 18,
          padding: "18px 24px",
          boxShadow: "0 10px 28px rgba(0,0,0,0.55)",
        }}
      >
        {chunkWords.map((word, i) => {
          const isCurrent = i === localActive;
          return (
            <span
              key={`${chunkIndex}-${i}`}
              style={{
                fontFamily: "'Arial Black', Impact, sans-serif",
                fontSize: 54,
                fontWeight: 900,
                textTransform: "uppercase",
                color: isCurrent ? "#FF3B30" : "#F3E8D2",
                transform: isCurrent ? "scale(1.1)" : "scale(1.0)",
                textShadow: "3px 3px 0px #000000",
                transition: "transform 60ms ease-out",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const VintageShort: React.FC = () => {
  const beats = (storyData as { beats: Beat[] }).beats || [];
  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1410" }}>
      {beats.map((beat, idx) => (
        <Sequence
          key={idx}
          from={beat.startFrame}
          durationInFrames={beat.durationFrames}
        >
          <BeatScene beat={beat} index={idx} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
*/}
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
