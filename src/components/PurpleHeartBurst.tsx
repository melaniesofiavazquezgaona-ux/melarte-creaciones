import { CSSProperties } from 'react';

export interface HeartParticle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  rot: number;
  size: number;
  delay: number;
  color: string;
}

const HEART_COLORS = [
  '#4B1D74',
  '#7242A6',
  '#9E6ED4',
  '#B685E8',
  '#632A99',
  '#D4AEF7',
];

export function createPurpleHeartBurst(
  originX: number,
  originY: number,
  baseId: number
): HeartParticle[] {
  const count = 16;
  const particles: HeartParticle[] = [];
  for (let i = 0; i < count; i++) {
    const spreadAngle =
      (-Math.PI * 0.92) + (i / (count - 1)) * (Math.PI * 0.84) + (Math.random() - 0.5) * 0.25;
    const distance = 68 + Math.random() * 110;
    particles.push({
      id: baseId + i,
      x: originX + (Math.random() - 0.5) * 24,
      y: originY + (Math.random() - 0.5) * 14,
      tx: Math.cos(spreadAngle) * distance,
      ty: Math.sin(spreadAngle) * distance - 36,
      rot: (Math.random() - 0.5) * 58,
      size: 16 + Math.round(Math.random() * 16),
      delay: Math.round(Math.random() * 170),
      color: HEART_COLORS[i % HEART_COLORS.length],
    });
  }
  return particles;
}

export function PurpleHeartBurstLayer({
  particles,
}: {
  particles: HeartParticle[];
}) {
  if (particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    >
      {particles.map((p) => {
        const style = {
          left: `${p.x}px`,
          top: `${p.y}px`,
          width: `${p.size}px`,
          height: `${p.size}px`,
          animationDelay: `${p.delay}ms`,
          '--tx': `${p.tx.toFixed(1)}px`,
          '--ty': `${p.ty.toFixed(1)}px`,
          '--rot': `${p.rot.toFixed(1)}deg`,
        } as CSSProperties;

        return (
          <svg
            key={p.id}
            viewBox="0 0 24 22"
            style={style}
            className="fixed animate-melarte-heart drop-shadow-sm"
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={p.color}
            />
          </svg>
        );
      })}
    </div>
  );
}
