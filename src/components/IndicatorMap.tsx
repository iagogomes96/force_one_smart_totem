import { assetPath } from '@/lib/site-config';
import { NearbyImage } from './Experience';

// Coordinates follow the coastline in the aerial photograph. Each new node
// connects back to an earlier node, so the route grows from a single hub.
const points = [
  [218, 145, 0],
  [177, 108, 0],
  [294, 155, 0],
  [203, 192, 0],
  [139, 149, 1],
  [235, 80, 1],
  [335, 101, 2],
  [359, 189, 2],
  [156, 213, 3],
  [125, 84, 1],
  [315, 51, 6],
  [391, 129, 6],
  [403, 80, 6],
  [421, 194, 7],
  [99, 119, 4],
  [183, 55, 1],
  [469, 121, 12],
  [483, 206, 13],
  [371, 45, 12],
  [275, 105, 2],
  [225, 224, 3],
  [438, 159, 11],
  [85, 74, 9],
  [507, 163, 16],
] as const;
const hubs = new Set([0, 1, 2, 3, 6, 7, 12, 13, 16]);

export function IndicatorMap() {
  return (
    <div className="numbers-media" aria-hidden="true">
      <NearbyImage
        className="city-lights"
        src={assetPath('/assets/numbers-background.webp')}
        alt=""
        fill
      />
      <svg viewBox="0 0 540 304" preserveAspectRatio="none">
        <defs>
          <radialGradient id="city-halo">
            <stop stopColor="#afffda" stopOpacity=".95" />
            <stop offset=".19" stopColor="#00ff89" stopOpacity=".55" />
            <stop offset=".48" stopColor="#00e673" stopOpacity=".17" />
            <stop offset="1" stopColor="#00d572" stopOpacity="0" />
          </radialGradient>
        </defs>
        {points.slice(1).map(([x, y, from]) => {
          const [a, b] = points[from];
          return (
            <path
              key={x}
              d={`M${a} ${b} Q${(a + x) / 2} ${(b + y) / 2 - 14} ${x} ${y}`}
              pathLength="1"
            />
          );
        })}
        {points.map(([x, y], i) => (
          <g key={x} className="city-node">
            <circle cx={x} cy={y} r={hubs.has(i) ? 32 : 16} fill="url(#city-halo)" />
            {hubs.has(i) && (
              <circle
                cx={x}
                cy={y}
                r="8"
                fill="none"
                stroke="#6affbd"
                strokeWidth=".55"
                opacity=".7"
              />
            )}
            <circle cx={x} cy={y} r={hubs.has(i) ? 3.1 : 1.65} fill="#effff9" />
          </g>
        ))}
      </svg>
      <span className="numbers-map-label numbers-map-label-people">
        Mais segurança
        <br />
        para pessoas
      </span>
      <span className="numbers-map-label numbers-map-label-cities">
        Cidades
        <br />
        mais conectadas
      </span>
      <span className="numbers-map-label numbers-map-label-network">
        Uma rede
        <br />
        em expansão
      </span>
    </div>
  );
}
