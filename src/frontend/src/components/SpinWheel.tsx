import { useRef, useState } from "react";

const SEGMENTS = [
  {
    id: "trivia-a",
    label: "TRIVIA",
    color: "oklch(80% 0.2 195)",
    darkColor: "oklch(30% 0.1 195)",
    emoji: "🧠",
    even: true,
  },
  {
    id: "dare-a",
    label: "DARE",
    color: "oklch(85% 0.2 90)",
    darkColor: "oklch(30% 0.1 90)",
    emoji: "🔥",
    even: false,
  },
  {
    id: "creative-a",
    label: "CREATIVE",
    color: "oklch(65% 0.25 300)",
    darkColor: "oklch(25% 0.12 300)",
    emoji: "🎨",
    even: true,
  },
  {
    id: "predict-a",
    label: "PREDICT",
    color: "oklch(75% 0.22 25)",
    darkColor: "oklch(28% 0.12 25)",
    emoji: "🔮",
    even: false,
  },
  {
    id: "trivia-b",
    label: "TRIVIA",
    color: "oklch(80% 0.2 195)",
    darkColor: "oklch(30% 0.1 195)",
    emoji: "🧠",
    even: true,
  },
  {
    id: "dare-b",
    label: "DARE",
    color: "oklch(85% 0.2 90)",
    darkColor: "oklch(30% 0.1 90)",
    emoji: "🔥",
    even: false,
  },
  {
    id: "creative-b",
    label: "CREATIVE",
    color: "oklch(65% 0.25 300)",
    darkColor: "oklch(25% 0.12 300)",
    emoji: "🎨",
    even: true,
  },
  {
    id: "predict-b",
    label: "PREDICT",
    color: "oklch(75% 0.22 25)",
    darkColor: "oklch(28% 0.12 25)",
    emoji: "🔮",
    even: false,
  },
];

interface SpinWheelProps {
  onSpinComplete: (segmentIndex: number) => void;
  disabled?: boolean;
}

export default function SpinWheel({
  onSpinComplete,
  disabled,
}: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const currentRotationRef = useRef(0);

  const spin = () => {
    if (isSpinning || disabled) return;
    setIsSpinning(true);
    const extraDegrees = Math.floor(Math.random() * 360);
    const fullRotations = (5 + Math.floor(Math.random() * 3)) * 360;
    const newRotation =
      currentRotationRef.current + fullRotations + extraDegrees;
    currentRotationRef.current = newRotation;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const normalized = ((newRotation % 360) + 360) % 360;
      const pointerAngle = (360 - normalized) % 360;
      const segmentIndex = Math.floor(pointerAngle / 45) % 8;
      onSpinComplete(segmentIndex);
    }, 3200);
  };

  const gradientStops = SEGMENTS.map((seg, i) => {
    const start = i * 45;
    const end = (i + 1) * 45;
    return `${seg.even ? seg.color : seg.darkColor} ${start}deg ${end}deg`;
  }).join(", ");

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              "0 0 40px oklch(80% 0.2 195 / 0.4), 0 0 80px oklch(80% 0.2 195 / 0.15), 0 0 120px oklch(65% 0.25 300 / 0.15)",
          }}
        />

        <div
          className="w-72 h-72 rounded-full p-1.5"
          style={{
            background:
              "conic-gradient(oklch(80% 0.2 195), oklch(85% 0.2 90), oklch(65% 0.25 300), oklch(75% 0.22 25), oklch(80% 0.2 195))",
          }}
        >
          <div
            className="w-full h-full rounded-full relative overflow-hidden"
            style={{
              background: `conic-gradient(${gradientStops})`,
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? "transform 3.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
                : "none",
            }}
          >
            {SEGMENTS.map((seg, i) => {
              const angleDeg = i * 45 + 22.5;
              const angleRad = (angleDeg * Math.PI) / 180;
              const radius = 36;
              const x = 50 + radius * Math.sin(angleRad);
              const y = 50 - radius * Math.cos(angleRad);
              return (
                <div
                  key={seg.id}
                  className="absolute flex flex-col items-center"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
                  }}
                >
                  <span className="text-lg leading-none">{seg.emoji}</span>
                  <span
                    className="font-black leading-none mt-0.5"
                    style={{
                      color: seg.even
                        ? "oklch(8% 0.02 260)"
                        : "oklch(90% 0.02 260)",
                      fontSize: "8px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {seg.label}
                  </span>
                </div>
              );
            })}

            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full flex items-center justify-center z-10"
              style={{
                background: "oklch(8% 0.02 260)",
                border: "2px solid oklch(80% 0.2 195 / 0.8)",
                boxShadow: "0 0 20px oklch(80% 0.2 195 / 0.6)",
              }}
            >
              <span className="text-xl">⚡</span>
            </div>
          </div>
        </div>

        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 z-20"
          style={{ filter: "drop-shadow(0 0 8px oklch(85% 0.2 90))" }}
        >
          <div
            className="w-0 h-0"
            style={{
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "24px solid oklch(85% 0.2 90)",
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={spin}
        disabled={isSpinning || disabled}
        data-ocid="home.spin.primary_button"
        className="neon-btn-cyan px-12 py-4 text-2xl font-black rounded-xl tracking-widest uppercase"
        style={{
          animation:
            !isSpinning && !disabled
              ? "pulse-glow 2s ease-in-out infinite"
              : "none",
        }}
      >
        {isSpinning ? (
          <span className="flex items-center gap-2">
            <span className="animate-spin inline-block">⚡</span> SPINNING...
          </span>
        ) : (
          "⚡ SPIN"
        )}
      </button>
    </div>
  );
}
