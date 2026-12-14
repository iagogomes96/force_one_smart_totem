import Image from 'next/image';
import { assetPath } from '@/lib/site-config';

export function AnswerWaves({ active }: { active: number }) {
  return (
    <svg
      className="answer-waves"
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wave-ink" x1="0" x2="1">
          <stop stopColor="#00ad78" stopOpacity="0" />
          <stop offset=".55" stopColor="#18e498" stopOpacity=".35" />
          <stop offset=".77" stopColor="#97ffdc" />
          <stop offset="1" stopColor="#00be89" stopOpacity=".24" />
        </linearGradient>
      </defs>
      <g style={{ translate: '0 ' + (active - 2) * 16 + 'px' }}>
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            d={`M-50 ${580 + i * 6} C440 ${150 + i * 16} 740 ${1020 - i * 21} 960 ${260 - i * 3} S1230 ${300 + i * 14} 1430 ${180 + i * 4}`}
            strokeWidth={i % 10 === 0 ? 1.6 : 0.7}
            opacity={i % 10 === 0 ? 0.84 : 0.44}
          />
        ))}
      </g>
    </svg>
  );
}

// Parent index and wave keep the arcs attached to the same rooftops at every size.
const points = [
  [247, 148, 0, 0],
  [206, 111, 0, 1],
  [292, 99, 0, 1],
  [310, 188, 0, 1],
  [198, 194, 0, 1],
  [164, 76, 1, 2],
  [254, 58, 2, 2],
  [324, 64, 2, 2],
  [368, 117, 3, 2],
  [355, 213, 3, 2],
  [255, 229, 4, 2],
  [140, 160, 4, 2],
  [110, 88, 5, 3],
  [219, 35, 6, 3],
  [296, 27, 7, 3],
  [386, 50, 7, 3],
  [405, 165, 8, 3],
  [390, 248, 9, 3],
  [300, 255, 10, 3],
  [170, 241, 10, 3],
  [103, 200, 11, 3],
  [71, 128, 12, 4],
  [150, 32, 13, 4],
  [346, 13, 14, 4],
  [412, 83, 15, 4],
];
export function Expansion() {
  return (
    <div className="region-art" aria-hidden="true">
      <Image src={assetPath('/assets/ecosystem-city.webp')} alt="" fill />
      <svg viewBox="0 0 420 280" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="roof-light">
            <stop stopColor="#adffdf" />
            <stop offset=".23" stopColor="#00ff95" stopOpacity=".78" />
            <stop offset="1" stopColor="#00ec73" stopOpacity="0" />
          </radialGradient>
        </defs>
        {points.map(([x, y, parent, wave], i) => {
          const [a, b] = points[parent];
          const delay = wave * 0.8 + (i % 3) * 0.075;
          return (
            <g key={i}>
              {i > 0 && (
                <path
                  pathLength="1"
                  style={{ animationDelay: delay - 0.45 + 's' }}
                  d={`M${a} ${b} Q${(a + x) / 2} ${Math.min(b, y) - 6} ${x} ${y}`}
                />
              )}
              <g className="rooftop" style={{ animationDelay: delay + 0.16 + 's' }}>
                <circle
                  cx={x}
                  cy={y}
                  r={wave === 0 ? 21 : wave < 2 ? 10 : 6}
                  fill="url(#roof-light)"
                />
                {i === 0 && (
                  <>
                    <circle
                      className="origin-ring"
                      cx={x}
                      cy={y}
                      r="12"
                      fill="none"
                      stroke="#81ffbd"
                      strokeWidth=".7"
                    />
                    <circle cx={x} cy={y} r="6" fill="#04291a" stroke="#46ff98" />
                  </>
                )}
                <circle cx={x} cy={y} r={wave < 2 ? 2.3 : 1.5} fill="#f2fff9" />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Each hop ends at the next light. Both routes share the same transmitter and receiver.
const skylineRoutes = [
  [
    [140, 195],
    [298, 238],
    [477, 212],
    [670, 251],
    [860, 195],
  ],
  [
    [140, 195],
    [346, 303],
    [560, 276],
    [733, 310],
    [860, 195],
  ],
];

export function Skyline() {
  return (
    <div className="skyline" aria-hidden="true">
      <span className="skyline-start" />
      <Image
        className="street-photo"
        src={assetPath('/assets/applications-background.webp')}
        fill
        alt=""
      />
      <svg className="signal" viewBox="0 0 1000 400" preserveAspectRatio="none">
        {skylineRoutes.map((route, lane) =>
          route.slice(1).map(([x, y], i) => {
            const [a, b] = route[i];
            const start = 0.25 + lane * 0.38 + i * 0.46;
            const d = `M${a} ${b} Q${(a + x) / 2} ${Math.min(b, y) - (lane ? 54 : 38)} ${x} ${y}`;
            return (
              <g key={lane + '-' + i}>
                <path d={d} pathLength="1" style={{ animationDelay: start + 's' }} />
                <path
                  className="relay-light"
                  d={d}
                  pathLength="1"
                  style={{ animationDelay: start + 's' }}
                />
                <circle cx={x} cy={y} r="4.5" style={{ animationDelay: start + 0.45 + 's' }} />
              </g>
            );
          }),
        )}
      </svg>
      {['smart-totem', 'smart-totem-left'].map((name) => (
        <div className="skyline-unit" key={name}>
          <Image
            className="final-render"
            src={assetPath('/assets/' + name + '.webp')}
            alt=""
            fill
          />
        </div>
      ))}
    </div>
  );
}
