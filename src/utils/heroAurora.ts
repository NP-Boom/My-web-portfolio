export interface AuroraWaveConfig {
  id: string;
  /** Vertical baseline position as a ratio of hero height (0..1) */
  baseYRatio: number;
  /** Slope across the viewport width (positive slopes downward left-to-right) */
  slopeRatio: number;
  /** Primary wave amplitude as a ratio of hero height */
  amplitudeRatio: number;
  /** Spatial frequency of the primary wave */
  frequency: number;
  /** Secondary harmonic amplitude ratio for organic curtain bends */
  harmonicAmplitudeRatio: number;
  /** Temporal drift speed (radians/sec) */
  speed: number;
  /** Initial phase offset (radians) */
  phase: number;
  /** Curtain thickness extending upward as a ratio of hero height */
  heightUpRatio: number;
  /** Curtain soft bleed extending downward as a ratio of hero height */
  heightDownRatio: number;
  /** Peak opacity (kept subtle for dark hero legibility) */
  opacity: number;
  /** Horizontal RGB gradient stops across the ribbon */
  colors: {
    start: [number, number, number];
    mid: [number, number, number];
    end: [number, number, number];
  };
}

export interface AuroraSamplePoint {
  x: number;
  y: number;
  topY: number;
  bottomY: number;
  alpha: number;
}

/** Curated twilight Aurora ribbon definitions tuned to navy, cyan, teal, and subtle indigo/gold */
export const DEFAULT_AURORA_WAVES: AuroraWaveConfig[] = [
  {
    id: 'aurora-primary-cyan',
    baseYRatio: 0.34,
    slopeRatio: -0.1,
    amplitudeRatio: 0.085,
    frequency: 1.55,
    harmonicAmplitudeRatio: 0.032,
    speed: 0.24,
    phase: 0.3,
    heightUpRatio: 0.29,
    heightDownRatio: 0.14,
    opacity: 0.34,
    colors: {
      start: [37, 99, 235],   // royal blue
      mid: [34, 211, 238],    // luminous cyan
      end: [45, 212, 191],    // soft aurora teal
    },
  },
  {
    id: 'aurora-upper-indigo',
    baseYRatio: 0.22,
    slopeRatio: 0.08,
    amplitudeRatio: 0.072,
    frequency: 1.25,
    harmonicAmplitudeRatio: 0.028,
    speed: 0.18,
    phase: 2.1,
    heightUpRatio: 0.24,
    heightDownRatio: 0.15,
    opacity: 0.26,
    colors: {
      start: [99, 102, 241],  // twilight indigo
      mid: [56, 189, 248],    // sky-400
      end: [129, 140, 248],   // soft indigo highlight
    },
  },
  {
    id: 'aurora-horizon-teal',
    baseYRatio: 0.44,
    slopeRatio: -0.06,
    amplitudeRatio: 0.062,
    frequency: 1.9,
    harmonicAmplitudeRatio: 0.024,
    speed: 0.2,
    phase: 4.2,
    heightUpRatio: 0.2,
    heightDownRatio: 0.12,
    opacity: 0.22,
    colors: {
      start: [45, 212, 191],  // emerald-teal whisper
      mid: [56, 189, 248],    // cyan glow
      end: [251, 191, 36],    // subtle warm twilight accent behind right skyline
    },
  },
];

/** Clamps a number to [min, max] */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Smoothly tapers Aurora ribbon intensity near horizontal viewport edges */
export function getEdgeFade(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  // Gentle ease-in/out over outer 14% margins
  const left = clamp(u / 0.14, 0, 1);
  const right = clamp((1 - u) / 0.14, 0, 1);
  const s = Math.min(left, right);
  return s * s * (3 - 2 * s);
}

/** Interpolates an RGB color along a 3-stop horizontal gradient (u in 0..1) */
export function sampleAuroraColor(
  colors: AuroraWaveConfig['colors'],
  u: number
): [number, number, number] {
  const t = clamp(u, 0, 1);
  if (t <= 0.5) {
    const k = t * 2;
    return [
      Math.round(colors.start[0] + (colors.mid[0] - colors.start[0]) * k),
      Math.round(colors.start[1] + (colors.mid[1] - colors.start[1]) * k),
      Math.round(colors.start[2] + (colors.mid[2] - colors.start[2]) * k),
    ];
  }
  const k = (t - 0.5) * 2;
  return [
    Math.round(colors.mid[0] + (colors.end[0] - colors.mid[0]) * k),
    Math.round(colors.mid[1] + (colors.end[1] - colors.mid[1]) * k),
    Math.round(colors.mid[2] + (colors.end[2] - colors.mid[2]) * k),
  ];
}

/** Samples smooth curtain spine & vertical extents across the canvas at time elapsedSeconds */
export function sampleAuroraWave(
  wave: AuroraWaveConfig,
  width: number,
  height: number,
  elapsedSeconds: number,
  segments = 48
): AuroraSamplePoint[] {
  if (width <= 0 || height <= 0 || segments < 2) return [];

  const points: AuroraSamplePoint[] = [];
  const t = elapsedSeconds * wave.speed + wave.phase;
  const breath = 0.88 + 0.12 * Math.sin(elapsedSeconds * 0.35 + wave.phase);

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const x = u * width;

    const primary = Math.sin(u * Math.PI * 2 * wave.frequency + t);
    const harmonic = Math.sin(u * Math.PI * 2 * (wave.frequency * 2.15) - t * 0.72 + 1.3);
    const swell = 0.82 + 0.18 * Math.sin(u * Math.PI * 3.1 - t * 0.55);

    const centerY =
      (wave.baseYRatio + wave.slopeRatio * (u - 0.5)) * height +
      (primary * wave.amplitudeRatio + harmonic * wave.harmonicAmplitudeRatio) * height;

    const up = wave.heightUpRatio * height * swell;
    const down = wave.heightDownRatio * height * (0.9 + 0.1 * Math.cos(u * Math.PI * 2 + t * 0.6));

    // Gentle shimmering curtain modulation
    const shimmer = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(u * Math.PI * 7.5 + t * 1.35));
    const edge = getEdgeFade(u);
    const alpha = clamp(wave.opacity * breath * shimmer * edge, 0, 0.55);

    points.push({
      x,
      y: centerY,
      topY: centerY - up,
      bottomY: centerY + down,
      alpha,
    });
  }

  return points;
}
