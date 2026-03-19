import { useEffect, useMemo, useState } from "react";
import { usePortfolio } from "../../hooks/usePortfolio";
import { formatUSD, formatPercent } from "../../lib/formatters";
import { useUiStore } from "../../store/uiStore";

export default function SavingsJar() {
  const { totals } = usePortfolio();
  const jarTriggerCount = useUiStore((s) => s.jarAnimationTriggerCount);
  const [localWavePhase, setLocalWavePhase] = useState(0);
  const [pulseScale, setPulseScale] = useState(1);

  useEffect(() => {
    // Each trigger nudges the wave phase to create a satisfying “rise” animation.
    setLocalWavePhase((prev) => prev + 1);
    setPulseScale(1.04);
    const timer = window.setTimeout(() => setPulseScale(1), 260);
    return () => window.clearTimeout(timer);
  }, [jarTriggerCount]);

  const goal = useMemo(
    () => Math.max(totals.currentValueUSD * 1.5, 100),
    [totals.currentValueUSD]
  );

  const pctRaw =
    goal === 0 ? 0 : Math.min(100, (totals.currentValueUSD / goal) * 100);
  const pctDisplay = pctRaw || 4;

  const fillY = useMemo(() => {
    // SVG viewBox height is 280; we clamp water between jar bottom and shoulders
    const minY = 220;
    const maxY = 80;
    const t = pctRaw / 100;
    return minY - (minY - maxY) * t;
  }, [pctRaw]);

  return (
    <div className="bg-yo-surface border border-yo-border rounded-3xl p-6 flex flex-col items-center justify-center">
      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">
        Savings jar
      </p>
      <div className="w-48 h-72">
        <svg
          viewBox="0 0 200 280"
          className="w-full h-full drop-shadow-[0_0_40px_rgba(61,220,132,0.35)] transition-transform duration-300"
          style={{ transform: `scale(${pulseScale})` }}
        >
          <defs>
            <clipPath id="jar-clip">
              <path
                d="M60 40 Q 60 20 100 20 Q 140 20 140 40 L 150 70 Q 160 90 160 130 L 160 210 Q 160 250 140 260 Q 120 270 80 270 Q 60 270 40 260 Q 20 250 20 210 L 20 130 Q 20 90 30 70 Z"
                fill="white"
              />
            </clipPath>
            <linearGradient id="water-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgba(34,197,94,0.9)" />
              <stop offset="100%" stopColor="rgba(16,185,129,0.9)" />
            </linearGradient>
          </defs>

          {/* Dark interior background */}
          <path
            d="M60 40 Q 60 20 100 20 Q 140 20 140 40 L 150 70 Q 160 90 160 130 L 160 210 Q 160 250 140 260 Q 120 270 80 270 Q 60 270 40 260 Q 20 250 20 210 L 20 130 Q 20 90 30 70 Z"
            fill="rgba(15,23,42,0.9)"
            stroke="rgba(148,163,184,0.3)"
            strokeWidth={2}
          />

          {/* Water fill clipped to jar shape */}
          <g clipPath="url(#jar-clip)">
            <rect
              x={22}
              width={156}
              y={fillY}
              height={270 - fillY}
              fill="url(#water-fill)"
            />
          </g>

          {/* Water surface waves */}
          <g clipPath="url(#jar-clip)">
            <path
              d={`M10 ${fillY} C 35 ${
                fillY - 6 - localWavePhase * 1.2
              }, 65 ${fillY + 6}, 95 ${fillY} C 125 ${
                fillY - 6 + localWavePhase * 0.8
              }, 155 ${fillY + 6}, 190 ${fillY}`}
              fill="none"
              stroke="rgba(240,253,250,0.7)"
              strokeWidth={2}
              className="animate-pulse"
            />
            <path
              d={`M0 ${fillY + 4} C 30 ${
                fillY - 2 + localWavePhase
              }, 60 ${fillY + 8}, 90 ${fillY + 4} C 120 ${
                fillY - 2 - localWavePhase * 0.6
              }, 150 ${fillY + 8}, 200 ${fillY + 4}`}
              fill="none"
              stroke="rgba(16,185,129,0.7)"
              strokeWidth={1.5}
            />
          </g>

          {/* Glass highlight */}
          <path
            d="M130 40 Q 132 30 140 28 Q 148 26 150 40 L 155 80 Q 160 110 160 180 Q 160 230 150 248"
            fill="none"
            stroke="rgba(248,250,252,0.18)"
            strokeWidth={5}
          />

          {/* Lid */}
          <rect
            x={60}
            y={18}
            width={80}
            height={10}
            rx={4}
            fill="rgba(148,163,184,0.35)"
          />
          <rect
            x={66}
            y={14}
            width={68}
            height={6}
            rx={3}
            fill="rgba(226,232,240,0.55)"
          />

          {/* Percentage text in the middle */}
          <text
            x="100"
            y="150"
            textAnchor="middle"
            className="font-mono"
            fill="rgba(248,250,252,0.92)"
            fontSize="24"
          >
            {pctDisplay.toFixed(1)}%
          </text>
        </svg>
      </div>

      <div className="mt-4 flex flex-col items-center gap-1 text-xs text-zinc-400">
        <p>
          Total saved:{" "}
          <span className="font-mono text-zinc-100">
            {formatUSD(totals.currentValueUSD)}
          </span>
        </p>
        <p>
          Yield earned:{" "}
          <span className="font-mono text-yo-amber">
            {formatUSD(totals.yieldEarnedUSD)}
          </span>
        </p>
        <p>
          Goal:{" "}
          <span className="font-mono text-zinc-100">
            {formatUSD(goal)}
          </span>{" "}
          · Progress: {formatPercent(pctRaw || 0)}
        </p>
      </div>
    </div>
  );
}

