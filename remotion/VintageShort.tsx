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

const PAPER = "#F3E8D2";
const INK = "#1A1410";
const CRIMSON = "#B81D13";
const GOLD = "#D4A017";
const CREAM = "#FFFDF7";
const MARBLE = "#EFE6D2";
const SOIL = "#8C6D46";
const SOIL_DARK = "#6B5232";

type Expression = "panicking" | "scheming" | "shocked" | "smug" | "broke";

interface Beat {
  narration: string;
  stamp?: string;
  expression?: string;
  prop?: string;
  on_screen?: string;
  imageFile: string;
  audioFile: string;
  startFrame: number;
  durationFrames: number;
}

/* ------------------------------------------------------------------ */
/* Animated props                                                      */
/* ------------------------------------------------------------------ */
const Termite: React.FC<{ x: number; y: number; phase: number; frame: number }> = ({ x, y, phase, frame }) => {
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

const BankProp: React.FC<{ frame: number }> = ({ frame }) => {
  const shake = frame < 40 ? Math.sin(frame * 2.1) * 1.5 : Math.sin(frame * 0.5) * 0.6;
  const bricks = [0, 1, 2, 3, 4].map((i) => {
    const t = (frame * 3.2 + i * 52) % 250;
    return { x: 48 + i * 30 + Math.sin(i * 3) * 8, y: 100 + t, r: t * 1.4 + i * 40, o: t > 220 ? (250 - t) / 30 : 1 };
  });
  return (
    <svg viewBox="0 0 220 260" width={340} height={400} style={{ overflow: "visible" }}>
      <g transform={`translate(${shake} 0)`} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <rect x={10} y={205} width={200} height={14} fill="#D5C09E" />
        <rect x={22} y={191} width={176} height={14} fill="#E0CDA8" />
        <polygon points="110,22 18,76 202,76" fill="#E6D5B8" />
        <circle cx={110} cy={58} r={8} fill={GOLD} strokeWidth={3} />
        <rect x={22} y={76} width={176} height={14} fill="#D5C09E" />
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
              strokeWidth={interpolate(frame, [0, 25 + i * 8], [0, 4], { extrapolateRight: "clamp" })}
            />
          </g>
        ))}
        <text x="110" y="214" textAnchor="middle" fontSize="15" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          FIRST NATIONAL BANK
        </text>
        <rect x={98} y={150} width={24} height={41} fill="#8C6D46" strokeWidth={3} />
        <g transform={`rotate(${Math.sin(frame / 6) * 6} 110 130)`}>
          <rect x={86} y={112} width={48} height={24} fill={CREAM} strokeWidth={3} />
          <text x="110" y="129" textAnchor="middle" fontSize="11" fontWeight={900} fill={CRIMSON} stroke="none">
            CLOSED
          </text>
        </g>
      </g>
      {bricks.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`} opacity={b.o}>
          <rect x={-9} y={-5} width={18} height={10} fill="#B5532E" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </svg>
  );
};

const GoldProp: React.FC<{ frame: number }> = ({ frame }) => {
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
    <svg viewBox="0 0 220 220" width={340} height={340} style={{ overflow: "visible" }}>
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {bar(20, 185, "b1")}
        {bar(112, 185, "b2")}
        {bar(66, 157, "b3")}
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
        {[[40, 40, 0], [182, 52, 9], [150, 120, 17]].map(([gx, gy, o], i) => (
          <g key={i} transform={`translate(${gx} ${gy}) scale(${glint(o)})`}>
            <path d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" fill={CREAM} strokeWidth={2.5} />
          </g>
        ))}
      </g>
    </svg>
  );
};

const JarProp: React.FC<{ frame: number }> = ({ frame }) => (
  <svg viewBox="0 0 220 240" width={340} height={370} style={{ overflow: "visible" }}>
    <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 5 62 L 215 62" stroke="#5E7B3A" strokeWidth={9} />
      <rect x={5} y={66} width={210} height={168} fill={SOIL} />
      {[[30, 90], [70, 215], [150, 100], [190, 200], [20, 170], [200, 140], [120, 220], [60, 130]].map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r={3 + (i % 3)} fill={SOIL_DARK} stroke="none" />
      ))}
      <rect x={78} y={90} width={64} height={16} rx={5} fill="#C4B08B" />
      <rect x={66} y={106} width={88} height={108} rx={20} fill={CREAM} fillOpacity={0.92} />
      <rect x={80} y={130} width={60} height={34} rx={3} fill="#C7D8B6" transform="rotate(-8 110 147)" />
      <text x="110" y="153" textAnchor="middle" fontSize="22" fontWeight={900} fill={INK} stroke="none">
        $$$
      </text>
      <circle cx={148} cy={170} r={6} fill={SOIL_DARK} strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => {
        const x = ((frame * 1.6 + i * 55) % 230) - 10;
        const y = 188 + (i % 2) * 22;
        return <Termite key={i} x={x} y={y} phase={i * 1.7} frame={frame} />;
      })}
    </g>
  </svg>
);

const StockProp: React.FC<{ frame: number }> = ({ frame }) => {
  const tapeShift = (frame * 4) % 160;
  const arrowPulse = 1 + Math.sin(frame / 4) * 0.08;
  return (
    <svg viewBox="0 0 220 240" width={340} height={370} style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="tapeClip">
          <rect x={14} y={188} width={192} height={28} />
        </clipPath>
      </defs>
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <rect x={20} y={20} width={180} height={150} rx={10} fill={CREAM} />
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
        <rect x={14} y={188} width={192} height={28} fill={INK} />
        <g clipPath="url(#tapeClip)">
          <g transform={`translate(${-tapeShift} 0)`} stroke="none">
            {[0, 1, 2, 3].map((i) => (
              <text key={i} x={20 + i * 160} y={208} fontSize="15" fontWeight={900} fill={i % 2 ? CREAM : "#FF6A5C"} fontFamily="Courier, monospace">
                {i % 2 ? "GM 12 ▼ RCA 41 ▼ " : "U.S.STEEL -38 ▼ DOW -12% ▼ "}
              </text>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
};

const LawProp: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const slam = spring({ frame: frame - 10, fps, config: { damping: 7, stiffness: 240 } });
  const sealScale = frame < 10 ? 0 : 2.4 - slam * 1.4;
  const sway = Math.sin(frame / 12) * 1.5;
  return (
    <svg viewBox="0 0 220 250" width={340} height={380} style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 110 125)`} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <rect x={38} y={34} width={144} height={178} fill={CREAM} />
        <ellipse cx={110} cy={34} rx={78} ry={12} fill="#E6D5B8" />
        <ellipse cx={110} cy={212} rx={78} ry={12} fill="#E6D5B8" />
        <text x="110" y="70" textAnchor="middle" fontSize="15" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
          OFFICIAL ORDER
        </text>
        {[100, 118, 136, 154].map((ly, i) => (
          <line key={ly} x1={58} y1={ly} x2={i === 3 ? 120 : 162} y2={ly} strokeWidth={2.5} />
        ))}
        <path d="M 62 186 q 10 -14 18 0 t 18 0 t 18 0" fill="none" strokeWidth={3} />
        <g transform={`translate(140 176) scale(${sealScale})`} opacity={frame < 10 ? 0 : 1}>
          <path
            d="M 0 -24 L 8 -18 L 18 -18 L 18 -8 L 26 0 L 18 8 L 18 18 L 8 18 L 0 26 L -8 18 L -18 18 L -18 8 L -26 0 L -18 -8 L -18 -18 L -8 -18 Z"
            fill={CRIMSON}
            strokeWidth={4}
          />
          <circle r={12} fill="none" stroke="#7A1209" strokeWidth={3} />
        </g>
      </g>
    </svg>
  );
};

const FlyingBill: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const t = frame / 30;
  const x = 40 + i * 60 + Math.sin(t * 2 + i * 1.4) * 18;
  const y = 80 + i * 22 + Math.cos(t * 2.4 + i) * 14 - ((frame * 0.6) % 40);
  const rot = Math.sin(t * 3 + i) * 14 - 8;
  const flap = Math.sin(frame * 0.9 + i * 1.3);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g transform={`scale(1 ${0.6 + flap * 0.5})`}>
        <path d="M -4 -14 Q -28 -42 -36 -14 Q -20 -22 -4 -14 Z" fill={CREAM} strokeWidth={3} />
        <path d="M 4 -14 Q 28 -42 36 -14 Q 20 -22 4 -14 Z" fill={CREAM} strokeWidth={3} />
      </g>
      <rect x={-34} y={-14} width={68} height={32} rx={4} fill="#D9E4C7" />
      <circle cx={0} cy={2} r={8} fill="#BFD1A8" strokeWidth={2.5} />
      <text y={8} textAnchor="middle" fontSize="14" fontWeight={900} fill={INK} stroke="none" fontFamily="Georgia, serif">
        $
      </text>
    </g>
  );
};

const CashProp: React.FC<{ frame: number }> = ({ frame }) => (
  <svg viewBox="0 0 220 220" width={340} height={340} style={{ overflow: "visible" }}>
    <g stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {[0, 1, 2].map((i) => (
        <FlyingBill key={i} i={i} frame={frame} />
      ))}
      <rect x={52} y={170} width={116} height={30} rx={4} fill="#D9E4C7" />
      <rect x={52} y={158} width={116} height={14} rx={4} fill="#BFD1A8" />
      <rect x={100} y={158} width={20} height={42} fill="#E6D5B8" />
    </g>
  </svg>
);

const PropIllustration: React.FC<{ prop?: string; scale?: number }> = ({ prop, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (prop || "").toLowerCase();
  const pop = spring({ frame, fps, config: { damping: 9, mass: 0.7 } });
  const float = Math.sin(frame / 7) * 8;
  const wobble = Math.sin(frame / 9) * 2.5;

  let art: React.ReactNode;
  if (p.includes("bank")) art = <BankProp frame={frame} />;
  else if (p.includes("gold")) art = <GoldProp frame={frame} />;
  else if (p.includes("jar")) art = <JarProp frame={frame} />;
  else if (p.includes("stock")) art = <StockProp frame={frame} />;
  else if (p.includes("law")) art = <LawProp frame={frame} />;
  else art = <CashProp frame={frame} />;

  return (
    <div
      style={{
        transform: `translateY(${float}px) rotate(${wobble}deg) scale(${pop * scale})`,
        filter: "drop-shadow(8px 10px 0px rgba(26,22,18,0.28))",
      }}
    >
      {art}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Character: talking bowler-hat rubber-hose rig                       */
/* ------------------------------------------------------------------ */
const Character: React.FC<{ expression: Expression; scale?: number }> = ({ expression, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 9, mass: 0.65 } });
  const blink = frame % 85 < 4 ? 0.1 : 1;

  // Squash & stretch bounce
  const lift = Math.abs(Math.sin((frame / 5.5) % (Math.PI * 2)));
  const bounce = -lift * 16;
  const sy = 1 + (lift - 0.5) * 0.09;
  const sx = 1 - (lift - 0.5) * 0.07;

  const tilt =
    expression === "panicking" ? Math.sin(frame / 2.5) * 7 : expression === "scheming" ? 6 : expression === "broke" ? -5 : Math.sin(frame / 10) * 2;

  const wave = Math.sin(frame / 3) * 18;
  const rub = Math.sin(frame / 2.2) * 6;
  const browBob = Math.sin(frame / 5) * 2;
  const jaw = 8 + Math.abs(Math.sin(frame / 4)) * 8;
  // Talking: mouth flaps open and closed while the narrator speaks
  const talk = 1.5 + Math.abs(Math.sin(frame * 0.95)) * 6;

  const arms = () => {
    switch (expression) {
      case "panicking":
        return (
          <>
            <path d={`M 60 112 Q 14 ${92 + wave * 0.3} ${27 + rub * 0.4} 50`} />
            <path d={`M 60 112 Q 106 ${92 - wave * 0.3} ${93 - rub * 0.4} 50`} />
            <circle cx={27 + rub * 0.4} cy={48} r={7} fill={CREAM} />
            <circle cx={93 - rub * 0.4} cy={48} r={7} fill={CREAM} />
          </>
        );
      case "scheming":
        return (
          <>
            <path d={`M 60 112 Q 32 130 ${54 + rub} 128`} />
            <path d={`M 60 112 Q 88 130 ${66 - rub} 128`} />
            <circle cx={54 + rub} cy={128} r={7} fill={CREAM} />
            <circle cx={66 - rub} cy={128} r={7} fill={CREAM} />
          </>
        );
      case "shocked":
        return (
          <>
            <path d={`M 60 112 Q 28 ${92 + wave * 0.3} 12 74`} />
            <path d={`M 60 112 Q 92 ${92 - wave * 0.3} 108 74`} />
            <circle cx={12} cy={72} r={7} fill={CREAM} />
            <circle cx={108} cy={72} r={7} fill={CREAM} />
          </>
        );
      case "smug":
        return (
          <>
            <path d="M 60 112 Q 14 118 44 150" />
            <path d="M 60 112 Q 106 118 76 150" />
            <circle cx={44} cy={150} r={6} fill={CREAM} />
            <circle cx={76} cy={150} r={6} fill={CREAM} />
          </>
        );
      default:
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

  const face = () => {
    switch (expression) {
      case "panicking":
        return (
          <>
            <path d={`M 38 ${42 + browBob} L 52 ${36 - browBob}`} strokeWidth={4} />
            <path d={`M 82 ${42 + browBob} L 68 ${36 - browBob}`} strokeWidth={4} />
            <circle cx={47} cy={52} r={8} fill={CREAM} strokeWidth={3} />
            <circle cx={73} cy={52} r={8} fill={CREAM} strokeWidth={3} />
            <circle cx={47 + Math.sin(frame) * 1.5} cy={52} r={3} fill={INK} />
            <circle cx={73 + Math.sin(frame) * 1.5} cy={52} r={3} fill={INK} />
            <ellipse cx={60} cy={76} rx={11} ry={talk + 4} fill={CRIMSON} strokeWidth={3} />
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
      case "scheming":
        return (
          <>
            <path d={`M 38 ${38 + browBob * 0.5} L 54 46`} strokeWidth={4.5} />
            <path d={`M 82 ${38 + browBob * 0.5} L 66 46`} strokeWidth={4.5} />
            <g transform={`translate(60 53) scale(1 ${blink}) translate(-60 -53)`}>
              <circle cx={47 + Math.sin(frame / 8) * 2} cy={53} r={5} fill={INK} />
              <circle cx={73 + Math.sin(frame / 8) * 2} cy={53} r={5} fill={INK} />
            </g>
            <path d="M 44 68 Q 60 84 78 65" strokeWidth={4} />
            <ellipse cx={60} cy={74} rx={9} ry={talk * 0.7} fill={CRIMSON} strokeWidth={2.5} />
          </>
        );
      case "shocked":
        return (
          <>
            <path d={`M 38 ${34 - Math.abs(browBob)} Q 47 ${26 - Math.abs(browBob)} 55 34`} strokeWidth={4} />
            <path d={`M 65 34 Q 73 ${26 - Math.abs(browBob)} 82 ${34 - Math.abs(browBob)}`} strokeWidth={4} />
            <circle cx={47} cy={50} r={10} fill={CREAM} strokeWidth={3.5} />
            <circle cx={73} cy={50} r={10} fill={CREAM} strokeWidth={3.5} />
            <circle cx={47} cy={50} r={3} fill={INK} />
            <circle cx={73} cy={50} r={3} fill={INK} />
            <path d={`M 46 70 L 74 70 L 70 ${70 + jaw} Q 60 ${78 + jaw} 50 ${70 + jaw} Z`} fill={CRIMSON} strokeWidth={3.5} />
          </>
        );
      case "smug":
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
            <ellipse cx={61} cy={74} rx={8} ry={talk * 0.6} fill={CRIMSON} strokeWidth={2.5} />
          </>
        );
      default:
        return (
          <>
            <path d={`M 38 ${45 + browBob * 0.5} L 53 39`} strokeWidth={4} />
            <path d={`M 82 ${45 + browBob * 0.5} L 67 39`} strokeWidth={4} />
            <g transform={`translate(60 54) scale(1 ${blink}) translate(-60 -54)`}>
              <circle cx={47} cy={55} r={5} fill={INK} />
              <circle cx={73} cy={55} r={5} fill={INK} />
            </g>
            <path d="M 45 80 Q 60 66 75 80" strokeWidth={4} />
            <ellipse cx={60} cy={77} rx={7} ry={talk * 0.5} fill={CRIMSON} strokeWidth={2.5} />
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
        transformOrigin: "50% 95%",
        overflow: "visible",
      }}
    >
      <ellipse cx={60} cy={208} rx={36 - lift * 6} ry={8 - lift} fill="rgba(26,22,18,0.25)" />
      <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx={60} cy={26} rx={34} ry={7} fill={INK} />
        <path d="M 40 26 Q 40 -2 60 -2 Q 80 -2 80 26 Z" fill={INK} />
        <rect x={40} y={17} width={40} height={5} fill={CRIMSON} stroke="none" />
        <circle cx={60} cy={58} r={32} fill={CREAM} />
        <path d="M 60 90 Q 57 122 60 150" />
        <path d="M 52 96 L 68 96 L 52 104 L 68 104 Z" fill={CRIMSON} strokeWidth={2.5} />
        <path d="M 60 150 Q 44 178 36 204" />
        <path d="M 60 150 Q 76 178 84 204" />
        <ellipse cx={30} cy={204} rx={12} ry={6} fill={INK} />
        <ellipse cx={90} cy={204} rx={12} ry={6} fill={INK} />
        {arms()}
        {face()}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Captions                                                            */
/* ------------------------------------------------------------------ */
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

const KaraokeCaptions: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const weights = words.map((w) => Math.max(2, w.length));
  const total = weights.reduce((a, b) => a + b, 0);
  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, dur)));
  let acc = 0;
  let active = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i] / total;
    if (progress < acc) {
      active = i;
      break;
    }
  }

  const chunks = chunkWords(words);
  let offset = 0;
  let chunkIdx = 0;
  for (let c = 0; c < chunks.length; c++) {
    if (active < offset + chunks[c].length) {
      chunkIdx = c;
      break;
    }
    offset += chunks[c].length;
  }
  const local = active - offset;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 130,
        left: 50,
        right: 50,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 22,
        zIndex: 20,
      }}
    >
      {chunks[chunkIdx].map((word, i) => {
        const hot = i === local;
        return (
          <span
            key={`${chunkIdx}-${i}`}
            style={{
              fontFamily: "Impact, 'Arial Black', sans-serif",
              fontSize: 92,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: hot ? CRIMSON : CREAM,
              WebkitTextStroke: `10px ${INK}`,
              paintOrder: "stroke fill",
              textShadow: `6px 6px 0 ${INK}`,
              transform: hot ? "scale(1.12) rotate(-2deg)" : "scale(1)",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* One beat of the story                                               */
/* ------------------------------------------------------------------ */
const EXPRS: Expression[] = ["panicking", "scheming", "shocked", "smug", "broke"];

const BeatScene: React.FC<{ beat: Beat; index: number }> = ({ beat, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(1, beat.durationFrames);
  const mode = index % 3; // 0: character left / prop right, 1: prop left / character right, 2: close-up

  const expression: Expression = EXPRS.includes(beat.expression as Expression)
    ? (beat.expression as Expression)
    : EXPRS[index % EXPRS.length];

  // Camera: Ken Burns on the background, push-in on the whole stage
  const bgScale = interpolate(frame, [0, dur], index % 2 === 0 ? [1.03, 1.15] : [1.15, 1.03], { extrapolateRight: "clamp" });
  const bgPan = interpolate(frame, [0, dur], index % 2 === 0 ? [-14, 14] : [14, -14], { extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, dur], mode === 2 ? [1.08, 1.2] : [1.0, 1.07], { extrapolateRight: "clamp" });

  const numScale = spring({ frame, fps, config: { damping: 9 } });
  const slide = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const enterX = (1 - slide) * (mode === 1 ? -180 : 180);
  const fade = interpolate(frame, [0, 4], [0.3, 1], { extrapolateRight: "clamp" });

  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 180, mass: 0.8 } });
  const shake = beat.stamp && frame < 12 ? Math.sin(frame * 2.4) * (12 - frame) * 1.3 : 0;
  const flicker = 0.04 + ((frame * 7) % 5) * 0.012;

  const stageStyle: React.CSSProperties = {
    position: "absolute",
    top: 470,
    left: 50,
    right: 50,
    height: 820,
    display: "flex",
    alignItems: "center",
    transform: `translateX(${enterX}px)`,
  };

  let stage: React.ReactNode;
  if (mode === 0) {
    stage = (
      <div style={{ ...stageStyle, justifyContent: "space-around" }}>
        <Character expression={expression} />
        <PropIllustration prop={beat.prop} />
      </div>
    );
  } else if (mode === 1) {
    stage = (
      <div style={{ ...stageStyle, justifyContent: "space-around" }}>
        <PropIllustration prop={beat.prop} />
        <Character expression={expression} />
      </div>
    );
  } else {
    stage = (
      <div style={{ ...stageStyle, justifyContent: "center" }}>
        <Character expression={expression} scale={1.18} />
        <div style={{ position: "absolute", right: -10, top: 30 }}>
          <PropIllustration prop={beat.prop} scale={0.62} />
        </div>
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, overflow: "hidden", opacity: fade }}>
      <Audio src={staticFile(beat.audioFile)} />

      {/* Empty 1930s background, slowly moving */}
      <Img
        src={staticFile(beat.imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale}) translate(${bgPan}px, 0px)`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: "rgba(243, 232, 210, 0.38)" }} />

      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake / 2}px) scale(${zoom})` }}>
        {beat.on_screen ? (
          <div
            style={{
              position: "absolute",
              top: beat.stamp ? 215 : 130,
              left: 60,
              right: 60,
              textAlign: "center",
              fontFamily: "Georgia, serif",
              fontSize: beat.on_screen.length > 10 ? 104 : 150,
              lineHeight: 0.95,
              fontWeight: 900,
              color: INK,
              textShadow: `4px 4px 0 ${PAPER}`,
              transform: `scale(${numScale}) rotate(${index % 2 ? 1.5 : -1.5}deg)`,
            }}
          >
            {beat.on_screen}
          </div>
        ) : null}

        {stage}

        {beat.stamp ? (
          <div
            style={{
              position: "absolute",
              top: 80,
              left: 0,
              right: 0,
              margin: "0 auto",
              width: "fit-content",
              transform: `scale(${2.1 - slam * 1.1}) rotate(${index % 2 === 0 ? -5 : 5}deg)`,
              opacity: Math.min(1, slam * 1.5),
              border: `8px solid ${CRIMSON}`,
              backgroundColor: "rgba(243, 232, 210, 0.92)",
              color: CRIMSON,
              padding: "12px 26px",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 900,
              fontSize: 56,
              letterSpacing: 4,
              textTransform: "uppercase",
              boxShadow: `6px 6px 0px ${INK}`,
            }}
          >
            {beat.stamp}
          </div>
        ) : null}
      </AbsoluteFill>

      {/* Vignette, ink frame, film flicker */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 130px rgba(24, 17, 10, 0.72)",
          border: `14px solid ${INK}`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{ backgroundColor: `rgba(255, 244, 214, ${flicker})`, mixBlendMode: "multiply", pointerEvents: "none" }}
      />

      <KaraokeCaptions text={beat.narration} dur={dur} />
    </AbsoluteFill>
  );
};

export const VintageShort: React.FC = () => {
  const beats = ((storyData as unknown) as { beats?: Beat[] }).beats || [];
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {beats.map((beat, idx) => (
        <Sequence key={idx} from={beat.startFrame} durationInFrames={Math.max(1, beat.durationFrames)}>
          <BeatScene beat={beat} index={idx} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
