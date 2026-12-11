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

interface Beat {
  narration: string;
  stamp?: string;
  imageFile: string;
  audioFile: string;
  startFrame: number;
  durationFrames: number;
}

// Split words into 2-3 word chunks (never a lone single word).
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

  // Spread words across the beat in proportion to their length,
  // so captions follow the voice instead of racing ahead of it.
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
              color: hot ? CRIMSON : "#FFFDF7",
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

const BeatScene: React.FC<{ beat: Beat; index: number }> = ({ beat, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(1, beat.durationFrames);

  // Alternate camera motion per beat: push-in vs pull-out, with opposite pans
  const zoomIn = index % 2 === 0;
  const baseScale = interpolate(frame, [0, dur], zoomIn ? [1.03, 1.15] : [1.15, 1.03], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, dur], index % 2 === 0 ? [-14, 14] : [14, -14], {
    extrapolateRight: "clamp",
  });

  // Rubber-hose rhythmic bounce with a hint of squash & stretch
  const beat1 = Math.sin((frame / fps) * Math.PI * 3.2);
  const bounceY = beat1 * 6;
  const squash = 1 + beat1 * 0.012;

  // Spring-loaded stamp slam + screen shake
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 180, mass: 0.8 } });
  const shakeX = frame < 8 ? Math.sin(frame * 2.5) * (8 - frame) * 1.6 : 0;
  const shakeY = frame < 8 ? Math.cos(frame * 2.1) * (8 - frame) * 0.9 : 0;

  // Projector flicker
  const flicker = 0.04 + ((frame * 7) % 5) * 0.012;

  // Quick fade in so cuts feel snappy but not harsh
  const fade = interpolate(frame, [0, 4], [0.4, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PAPER,
        overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
        opacity: fade,
      }}
    >
      <Audio src={staticFile(beat.audioFile)} />

      <Img
        src={staticFile(beat.imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${baseScale * squash}) translate(${panX}px, ${bounceY}px)`,
        }}
      />

      {/* Vintage vignette + double ink frame */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 130px rgba(24, 17, 10, 0.72)",
          border: `14px solid ${INK}`,
          pointerEvents: "none",
        }}
      />

      {/* Film flicker */}
      <AbsoluteFill
        style={{
          backgroundColor: `rgba(255, 244, 214, ${flicker})`,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      {/* Crimson ink stamp */}
      {beat.stamp ? (
        <div
          style={{
            position: "absolute",
            top: 90,
            right: index % 2 === 0 ? 54 : undefined,
            left: index % 2 === 1 ? 54 : undefined,
            transform: `scale(${0.4 + slam * 0.6}) rotate(${index % 2 === 0 ? -6 : 6}deg)`,
            opacity: Math.min(1, slam * 1.5),
            border: `6px solid ${CRIMSON}`,
            backgroundColor: "rgba(243, 232, 210, 0.92)",
            color: CRIMSON,
            padding: "10px 24px",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 3,
            textTransform: "uppercase",
            boxShadow: `6px 6px 0px ${INK}`,
          }}
        >
          {beat.stamp}
        </div>
      ) : null}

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
