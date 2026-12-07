import { useEffect, useRef, useState } from 'react';

const WHEEL_COLORS = [
  '#0F2D5C',
  '#EA580C',
  '#059669',
  '#D97706',
  '#2563EB',
  '#DC2626',
  '#0D9488',
  '#7C3AED',
];

interface WheelSpinnerProps {
  labels: string[];
  disabled?: boolean;
  onSpinComplete: (pickedIndex: number, pickedLabel: string) => void;
}

export function WheelSpinner({ labels, disabled, onSpinComplete }: WheelSpinnerProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landedLabel, setLandedLabel] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const count = Math.max(labels.length, 4);
  const sliceDeg = 360 / count;

  const spin = () => {
    if (spinning || disabled) return;
    setSpinning(true);
    setLandedLabel(null);
    const chosenIndex = Math.floor(Math.random() * count);
    const extraSpins = 5 * 360;
    const sliceCenter = chosenIndex * sliceDeg + sliceDeg / 2;
    const targetMod = (360 - sliceCenter + 360) % 360;
    const currentMod = rotation % 360;
    const delta = extraSpins + ((targetMod - currentMod + 360) % 360);
    const nextRotation = rotation + delta;
    setRotation(nextRotation);

    timerRef.current = window.setTimeout(() => {
      const label = labels[chosenIndex % labels.length] || `Categoría ${chosenIndex + 1}`;
      setSpinning(false);
      setLandedLabel(label);
      onSpinComplete(chosenIndex, label);
    }, 1850);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[18px] border-x-transparent border-t-orange-500 drop-shadow"
        />

        <svg
          viewBox="0 0 200 200"
          className="h-full w-full rounded-full border-4 border-slate-900 shadow-lg dark:border-slate-700"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
          }}
        >
          {Array.from({ length: count }).map((_, i) => {
            const startAngle = (i * sliceDeg - 90) * (Math.PI / 180);
            const endAngle = ((i + 1) * sliceDeg - 90) * (Math.PI / 180);
            const x1 = 100 + 96 * Math.cos(startAngle);
            const y1 = 100 + 96 * Math.sin(startAngle);
            const x2 = 100 + 96 * Math.cos(endAngle);
            const y2 = 100 + 96 * Math.sin(endAngle);
            const largeArc = sliceDeg > 180 ? 1 : 0;
            const pathData = `M 100 100 L ${x1} ${y1} A 96 96 0 ${largeArc} 1 ${x2} ${y2} Z`;
            const midAngle = ((i + 0.5) * sliceDeg - 90) * (Math.PI / 180);
            const tx = 100 + 62 * Math.cos(midAngle);
            const ty = 100 + 62 * Math.sin(midAngle);
            const textRot = (i + 0.5) * sliceDeg;
            const shortLabel = (labels[i % labels.length] || `C${i + 1}`).slice(0, 12);

            return (
              <g key={i}>
                <path
                  d={pathData}
                  fill={WHEEL_COLORS[i % WHEEL_COLORS.length]}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={tx}
                  y={ty}
                  fill="#ffffff"
                  fontSize="7.5"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${textRot}, ${tx}, ${ty})`}
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}
          <circle cx="100" cy="100" r="18" fill="#0F172A" stroke="#ffffff" strokeWidth="2.5" />
          <text
            x="100"
            y="101"
            fill="#ffffff"
            fontSize="7"
            fontWeight="800"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            MP
          </text>
        </svg>
      </div>

      <button
        type="button"
        disabled={spinning || disabled}
        onClick={spin}
        className="rounded-xl bg-[#0F2D5C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-500"
      >
        {spinning ? 'Girando ruleta...' : 'Girar ruleta'}
      </button>

      {landedLabel && (
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Categoría seleccionada:{' '}
          <span className="text-orange-600 dark:text-orange-400">{landedLabel}</span>
        </p>
      )}
    </div>
  );
}

interface Dice3DProps {
  disabled?: boolean;
  onRollComplete: (face: number) => void;
}

const FACE_TRANSFORMS: Record<number, { rx: number; ry: number }> = {
  1: { rx: 0, ry: 0 },
  2: { rx: 0, ry: -90 },
  3: { rx: -90, ry: 0 },
  4: { rx: 90, ry: 0 },
  5: { rx: 0, ry: 90 },
  6: { rx: 180, ry: 0 },
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DiceFace({ pips, transform }: { pips: number[]; transform: string }) {
  return (
    <div
      className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1.5 rounded-2xl border-2 border-slate-300 bg-white p-3 shadow-inner dark:border-slate-600 dark:bg-slate-100"
      style={{ transform, backfaceVisibility: 'hidden' }}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-center">
          {pips.includes(idx) && <span className="h-3 w-3 rounded-full bg-slate-900" />}
        </div>
      ))}
    </div>
  );
}

export function Dice3DRoller({ disabled, onRollComplete }: Dice3DProps) {
  const [rot, setRot] = useState({ rx: -18, ry: 24 });
  const [rolling, setRolling] = useState(false);
  const [lastFace, setLastFace] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const roll = () => {
    if (rolling || disabled) return;
    setRolling(true);
    setLastFace(null);
    const face = Math.floor(Math.random() * 6) + 1;
    const base = FACE_TRANSFORMS[face];
    setRot((prev) => ({
      rx: prev.rx - (prev.rx % 360) + 720 + base.rx,
      ry: prev.ry - (prev.ry % 360) + 720 + base.ry,
    }));

    timerRef.current = window.setTimeout(() => {
      setRolling(false);
      setLastFace(face);
      onRollComplete(face);
    }, 1050);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="perspective-1000 flex h-32 w-32 items-center justify-center">
        <div
          className="preserve-3d relative h-24 w-24"
          style={{
            transform: `rotateX(${rot.rx}deg) rotateY(${rot.ry}deg)`,
            transition: 'transform 1s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <DiceFace pips={PIP_LAYOUTS[1]} transform="translateZ(48px)" />
          <DiceFace pips={PIP_LAYOUTS[2]} transform="rotateY(90deg) translateZ(48px)" />
          <DiceFace pips={PIP_LAYOUTS[3]} transform="rotateX(90deg) translateZ(48px)" />
          <DiceFace pips={PIP_LAYOUTS[4]} transform="rotateX(-90deg) translateZ(48px)" />
          <DiceFace pips={PIP_LAYOUTS[5]} transform="rotateY(-90deg) translateZ(48px)" />
          <DiceFace pips={PIP_LAYOUTS[6]} transform="rotateY(180deg) translateZ(48px)" />
        </div>
      </div>

      <button
        type="button"
        disabled={rolling || disabled}
        onClick={roll}
        className="rounded-xl bg-[#0F2D5C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-500"
      >
        {rolling ? 'Lanzando dado...' : 'Lanzar dado 3D'}
      </button>

      {lastFace !== null && (
        <p className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
          Resultado: <span className="text-orange-600 dark:text-orange-400">{lastFace}</span>
          {lastFace >= 5 && ' (+1 bonificación)'}
        </p>
      )}
    </div>
  );
}

interface CardDeckProps {
  disabled?: boolean;
  cardTitle?: string;
  onDrawComplete: () => void;
}

export function SecurityCardDeck({ disabled, cardTitle, onDrawComplete }: CardDeckProps) {
  const [flipped, setFlipped] = useState(false);

  const draw = () => {
    if (disabled || flipped) return;
    setFlipped(true);
    window.setTimeout(() => {
      onDrawComplete();
    }, 550);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        disabled={disabled || flipped}
        onClick={draw}
        className="perspective-1000 group h-44 w-64 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
      >
        <div
          className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
            flipped ? 'rotate-y-180' : 'group-hover:-translate-y-1'
          }`}
        >
          {/* Back of card */}
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#0F2D5C] bg-[#0F2D5C] p-5 text-white shadow-md dark:border-slate-700 dark:bg-[#151E30]">
            <img
              src="/assets/brand-icon.png"
              alt="SERVIAL"
              className="h-10 w-10 rounded-lg bg-white/10 p-1 object-contain"
              referrerPolicy="no-referrer"
            />
            <p className="mt-3 font-display text-sm font-bold">Mazo de Seguridad MP</p>
            <p className="mt-1 text-xs text-slate-200 dark:text-slate-400">
              Toca para robar una carta
            </p>
          </div>

          {/* Front of card */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-orange-500 bg-white p-5 shadow-md dark:bg-[#0F1624]">
            <p className="font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
              CARTA ACTIVADA
            </p>
            <p className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              {cardTitle || 'Reto operativo seleccionado'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Responde la pregunta abajo para sumar puntos.
            </p>
          </div>
        </div>
      </button>
    </div>
  );
}

const SLOT_SYMBOLS = ['7', '★', '♦', '✓', '⚠', 'MP'];

interface SlotMachineProps {
  disabled?: boolean;
  onSpinComplete: (symbols: string[]) => void;
}

export function SlotMachine({ disabled, onSpinComplete }: SlotMachineProps) {
  const [reels, setReels] = useState(['7', '★', 'MP']);
  const [spinning, setSpinning] = useState(false);

  const spin = () => {
    if (spinning || disabled) return;
    setSpinning(true);

    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks += 1;
      setReels([
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
      ]);
      if (ticks >= 14) {
        window.clearInterval(interval);
        const final = [
          SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
          SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
          SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
        ];
        setReels(final);
        setSpinning(false);
        onSpinComplete(final);
      }
    }, 85);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 rounded-2xl border-2 border-slate-900 bg-slate-900 p-4 shadow-lg dark:border-slate-700 dark:bg-[#090E1A]">
        {reels.map((sym, idx) => (
          <div
            key={idx}
            className="flex h-20 w-16 items-center justify-center rounded-xl border border-slate-200 bg-white font-display text-2xl font-extrabold text-[#0F2D5C] dark:border-slate-700 dark:bg-[#151E30] dark:text-orange-400 sm:w-20"
          >
            {sym}
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={spinning || disabled}
        onClick={spin}
        className="rounded-xl bg-[#0F2D5C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-500"
      >
        {spinning ? 'Girando rodillos...' : 'Activar Jackpot'}
      </button>
    </div>
  );
}
