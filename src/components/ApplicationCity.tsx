import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { assetPath } from '@/lib/site-config';

// Only the initial pulse leaves the totem. Permanent routes join city sites.
const sites = [
  { x: 55, y: 32, bend: 5 },
  { x: 30, y: 25, bend: 10 },
  { x: 8, y: 45, bend: 27 },
  { x: 36, y: 48, bend: 34 },
  { x: 57, y: 57, bend: 40 },
] as const;

const branches = [
  { x: 12, y: 21, route: 'M30 25 Q21 12 12 21' },
  { x: 21, y: 38, route: 'M12 21 Q19 23 21 38' },
  { x: 2, y: 31, route: 'M12 21 Q4 18 2 31' },
  { x: 17, y: 57, route: 'M8 45 Q14 44 17 57' },
  { x: 3, y: 64, route: 'M17 57 Q9 53 3 64' },
  { x: 46, y: 39, route: 'M21 38 Q32 19 46 39' },
];

const branchTiming = (i: number) => ({ '--arrival': 2.12 + i * 0.19 + 's' }) as React.CSSProperties;

export function ApplicationCity({ highlight }: { highlight: number | null }) {
  return (
    <div className="applications-ambient" aria-hidden="true">
      <Image
        src={assetPath('/assets/applications-background.webp')}
        alt=""
        fill
        sizes="(max-width:767px) 130vw, 80vw"
      />
      <svg className="site-routes" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="launch-signal" pathLength="1" d="M74 18 Q64 -2 55 32" />
        {branches.map(({ route }, i) => (
          <g key={route} className="site-branch" style={branchTiming(i)}>
            <path className="site-link" pathLength="1" d={route} />
            <path className="site-spark" pathLength="1" d={route} />
          </g>
        ))}
        <g className="site-crosslinks">
          <path className="site-link" pathLength="1" d="M2 31 Q8 28 21 38 Q30 38 36 48" />
          <path
            className="site-link"
            pathLength="1"
            d="M3 64 Q2 51 8 45 Q14 37 21 38 Q19 53 17 57"
          />
        </g>
        {sites.map(({ x, y, bend }, i) => {
          const { x: a, y: b } = sites[(i + sites.length - 1) % sites.length];
          const route = `M${a} ${b} Q${(a + x) / 2} ${i === 0 ? 41 : bend} ${x} ${y}`;
          return (
            <g key={x} data-site={i} data-lit={highlight === i}>
              <path className="site-link" pathLength="1" d={route} />
              <path className="site-spark" pathLength="1" d={route} />
              {i === 3 && <path className="site-link" pathLength="1" d="M55 32 Q42 22 36 48" />}
              {i === 4 && <path className="site-link" pathLength="1" d="M30 25 Q49 20 57 57" />}
            </g>
          );
        })}
      </svg>
      {[...sites, ...branches].map(({ x, y }, i) => (
        <span
          className="site-marker"
          key={x}
          data-site={i < sites.length ? i : undefined}
          data-lit={highlight === i}
          style={{
            left: x + '%',
            top: y + '%',
            ...(i >= sites.length && branchTiming(i - sites.length)),
          }}
        >
          <MapPin fill="currentColor" strokeWidth={1.4} />
          <span className="site-node" />
        </span>
      ))}
    </div>
  );
}
