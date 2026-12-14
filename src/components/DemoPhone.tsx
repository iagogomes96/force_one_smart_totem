import { memo, useState, useRef, useEffect, type PointerEvent } from 'react';
import Image from 'next/image';
import {
  Radio,
  MapPin,
  Cloud,
  ScanSearch,
  Wifi,
  BatteryFull,
  Signal,
  Search,
  ChevronRight,
  ArrowLeft,
  Bookmark,
  Play,
  Pause,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import { assetPath } from '@/lib/site-config';

const points = [
  { name: 'Portaria', area: 'Vila Âmbar', x: 28, y: 27, color: '#c99458' },
  { name: 'Galeria', area: 'Pátio Solar', x: 72, y: 43, color: '#49aba8' },
  { name: 'Alameda', area: 'Jardim Lunar', x: 46, y: 73, color: '#9396ca' },
  { name: 'Praça', area: 'Vila Âmbar', x: 23, y: 53, color: '#9bb66c' },
  { name: 'Passarela', area: 'Jardim Lunar', x: 78, y: 17, color: '#d47964' },
];
const tabs = [
  { label: 'Ao vivo', Icon: Radio, hint: 'Escolha uma câmera para ampliar a cena.' },
  { label: 'Mapa', Icon: MapPin, hint: 'Toque em um marcador para localizar a câmera.' },
  { label: 'Gravações', Icon: Cloud, hint: 'Escolha o horário e simule salvar um trecho.' },
  {
    label: 'Full HD',
    Icon: ScanSearch,
    hint: 'Mova a lupa sobre a imagem para explorar os detalhes.',
  },
];

const StreetBackground = memo(function StreetBackground({ id }: { id: number }) {
  const color = points[id].color;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} transform={`translate(${i * 44 - 10} ${(i * 19 + id * 25) % 52})`}>
          <rect width="50" height="96" fill={i % 2 ? '#213241' : '#344655'} />
          {Array.from({ length: 12 }, (_, j) => (
            <rect
              key={j}
              x={5 + (j % 3) * 14}
              y={6 + Math.floor(j / 3) * 13}
              width="8"
              height="6"
              fill={(i + j + id) % 3 ? '#16242e' : '#fdd299'}
            />
          ))}
        </g>
      ))}
      <path fill="#586362" d="M0 91H320V180H0z" />
      <path fill="#243039" d="M0 119L320 92V158L0 200Z" />
      <path
        d="M0 153L320 124"
        fill="none"
        stroke="#ede1b9"
        strokeWidth="2"
        strokeDasharray="23 15"
      />
      <g transform={`translate(${id % 2 ? 130 : 14} 0)`}>
        <path fill="#162425" d="M0 50H160V98L0 111Z" />
        <path fill={color} d="M-5 41H168V54L-5 62Z" />
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <rect
              x={n * 30 + 6}
              y="65"
              width="24"
              height={38 - n * 2}
              fill={n === 1 ? '#ffda92' : color}
            />
            <path stroke="#233" strokeWidth="3" d={`M${n * 30 + 18} 65v36`} />
          </g>
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${[6, 183, 295][i] + id * 4} ${i * -6})`}>
          <path stroke="#392d24" strokeWidth="6" d="M0 110V51" />
          <circle cy="58" r="26" fill="#123e36" />
          <circle cx="-11" cy="49" r="19" fill="#27604a" />
          <circle cx="9" cy="39" r="15" fill="#3e8063" />
        </g>
      ))}
    </>
  );
});

function Street({ id, time = 105, live = false }: { id: number; time?: number; live?: boolean }) {
  // Wrap only once the entire car has cleared the edge of the viewport.
  const x = ((time * 14 + id * 41 + 54) % 392) - 68;
  return (
    <svg
      className="demo-city"
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ background: `hsl(214 22% ${60 - time * 0.25}%)` }}
    >
      <StreetBackground id={id} />
      <g className="demo-vehicle" transform={`translate(${x} ${144 - x * 0.09})`}>
        <g className={live ? 'demo-traffic' : ''}>
          <path d="M0 0L6-10L16-12L23-22H46L56-13L65-10V0Z" fill="#cbd4d6" />
          <path fill="#233642" d="M20-12L26-20H43L51-12Z" />
          <circle cx="14" r="6" />
          <circle cx="51" r="6" />
          <circle cx="62" cy="-7" r="3" fill="#fff6b2" />
        </g>
      </g>
      <path d="M250 99V20h-22" stroke="#192426" strokeWidth="4" fill="none" />
      <circle cx="228" cy="22" r="5" fill="#ffefca" />
    </svg>
  );
}

function MiniMap({ id, pick }: { id: number; pick: (i: number) => void }) {
  return (
    <div className="demo-map">
      <svg viewBox="0 0 250 280" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern
            id="demo-blocks"
            width="47"
            height="34"
            patternTransform="rotate(-23)"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0H47V34H0Z M14 0V34 M0 16H47"
              stroke="#39443f"
              fill="#1a2323"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <rect width="250" height="280" fill="url(#demo-blocks)" />
        <path d="M-20 10Q110 150 75 300" stroke="#29455a" strokeWidth="15" fill="none" />
        <path d="M125 165l65-30 23 39-60 35Z" fill="#1d4636" />
        <path
          d="M-10 200Q145 140 250 24 M-6 55L162 280 M148 0L250 248 M0 254L250 167"
          stroke="#59615b"
          strokeWidth="5"
          fill="none"
        />
      </svg>
      {points.map((p, i) => (
        <button
          key={p.name}
          aria-label={'Localizar ' + p.name}
          aria-pressed={i === id}
          style={{ left: p.x + '%', top: p.y + '%' }}
          onClick={() => pick(i)}
        >
          <MapPin size={19} />
        </button>
      ))}
    </div>
  );
}

export default function DemoPhone({ scene }: { scene: number }) {
  const [tab, setTab] = useState(0),
    [id, pick] = useState(scene),
    [open, expand] = useState(false),
    [query, search] = useState(''),
    [time, seek] = useState(65),
    [playing, play] = useState(false),
    [saved, save] = useState<{ id: number; time: number } | null>(null),
    [archive, review] = useState(false);
  const [lens, move] = useState([50, 50]),
    [zoom, magnify] = useState(2);
  const swipe = useRef<number[] | null>(null);
  const phone = useRef<HTMLDivElement>(null);
  const current = points[id];
  const go = (i: number) => {
    if (i !== tab && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      phone.current?.animate(
        [
          { transform: 'rotateY(0deg)' },
          { transform: 'rotateY(' + (i > tab ? -9 : 9) + 'deg) scale(.98)' },
          { transform: 'rotateY(0deg)' },
        ],
        { duration: 540, easing: 'ease-in-out' },
      );
    }
    setTab(i);
    play(false);
    review(false);
    expand(false);
  };
  const clock = (t: number) =>
    17 + Math.floor(t / 60) + ':' + String(Math.floor(t) % 60).padStart(2, '0');
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let last = performance.now();
    const tick = (now: number) => {
      // One simulated minute per 350 ms, independent of display refresh rate.
      const elapsed = Math.max(0, Math.min(80, now - last));
      last = now;
      seek((previous) => Math.min(179, previous + elapsed / 350));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => {
    if (playing && time === 179) play(false);
  }, [time, playing]);
  function locate(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    move([
      Math.max(0, Math.min(100, ((e.clientX - r.left) * 100) / r.width)),
      Math.max(0, Math.min(100, ((e.clientY - r.top) * 100) / r.height)),
    ]);
  }
  const shown = archive && saved ? saved : { id, time };
  const filtered = points
    .map((p, i) => ({ ...p, i }))
    .filter((p) =>
      (p.name + ' ' + p.area)
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR').trim()),
    );
  return (
    <div
      className="demo-stage"
      data-mode={tab}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--glint', ((e.clientX - r.left) / r.width) * 100 + '%');
      }}
    >
      <div
        className="demo-orbit"
        aria-hidden="true"
        style={{ '--turn': tab * 90 + 'deg' } as React.CSSProperties}
      >
        <i />
      </div>
      <svg
        className="demo-wires"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          'M15 27Q30 27 50 45',
          'M85 27Q70 27 50 45',
          'M85 73Q70 73 50 55',
          'M15 73Q30 73 50 55',
        ].map((d, i) => (
          <g key={d}>
            <path d={d} />
            {tab === i && <path className="demo-pulse" d={d} pathLength="1" />}
          </g>
        ))}
      </svg>
      <div className="demo-body" ref={phone}>
        <div
          className="demo-glass"
          onPointerDown={(e) => {
            swipe.current = (e.target as Element).closest('input,.demo-lens')
              ? null
              : [e.clientX, e.clientY];
          }}
          onPointerCancel={() => (swipe.current = null)}
          onPointerUp={(e) => {
            if (!swipe.current) return;
            const dx = e.clientX - swipe.current[0],
              dy = e.clientY - swipe.current[1];
            swipe.current = null;
            if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              go(Math.max(0, Math.min(3, tab - Math.sign(dx))));
            }
          }}
        >
          <div className="demo-status" aria-hidden="true">
            18:05{' '}
            <span>
              <Signal />
              <Wifi />
              <BatteryFull />
            </span>
          </div>
          <div className="demo-brand">
            <Image
              src={assetPath('/assets/logo-force-one.webp')}
              width={104}
              height={28}
              alt="Force One"
            />
            <span>Simulação</span>
          </div>
          <div className="demo-page" key={tab}>
            {tab === 0 && !open && (
              <>
                <label className="demo-search">
                  <Search size={15} />
                  <input
                    aria-label="Pesquisar câmera"
                    placeholder="Pesquisar câmera"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                {filtered.map((p) => (
                  <button
                    key={p.name}
                    className="demo-row"
                    onClick={() => {
                      pick(p.i);
                      expand(true);
                    }}
                  >
                    <Street id={p.i} />
                    <span>
                      {p.name}
                      <small>{p.area}</small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
                {!filtered.length && <small>Nenhuma câmera encontrada.</small>}
              </>
            )}
            {tab === 0 && open && (
              <>
                <button className="demo-return" onClick={() => expand(false)}>
                  <ArrowLeft size={17} />
                  Câmeras
                </button>
                <Street id={id} live />
                <h3>{current.name}</h3>
                <small>{current.area} · Ao vivo simulado</small>
                <button className="demo-action" onClick={() => go(2)}>
                  Ver gravações
                </button>
              </>
            )}
            {tab === 1 && (
              <>
                <MiniMap id={id} pick={pick} />
                <button
                  className="demo-row"
                  onClick={() => {
                    go(0);
                    expand(true);
                  }}
                >
                  <Street id={id} />
                  <span>
                    {current.name}
                    <small>{current.area}</small>
                  </span>
                  <ChevronRight size={14} />
                </button>
              </>
            )}
            {tab === 2 && (
              <>
                <h3>{archive ? 'Vídeo salvo' : 'Gravação em nuvem'}</h3>
                <Street id={shown.id} time={shown.time} />
                <strong>
                  {points[shown.id].name} · {clock(shown.time)}
                </strong>
                {archive ? (
                  <>
                    <small>Trecho ilustrativo · Apenas nesta demonstração</small>
                    <button className="demo-action" onClick={() => review(false)}>
                      Voltar à linha do tempo
                    </button>
                  </>
                ) : (
                  <>
                    <div className="demo-scrub">
                      <button
                        aria-label={playing ? 'Pausar' : 'Reproduzir'}
                        onClick={() => {
                          if (time === 179) seek(0);
                          play(!playing);
                        }}
                      >
                        {playing ? <Pause /> : <Play />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="179"
                        step="0.01"
                        onPointerDown={() => play(false)}
                        value={time}
                        aria-label="Horário simulado"
                        aria-valuetext={clock(time)}
                        onChange={(e) => {
                          play(false);
                          seek(+e.target.value);
                        }}
                      />
                    </div>
                    <div className="demo-hours">
                      {[0, 60, 120].map((t) => (
                        <button
                          key={t}
                          aria-pressed={Math.floor(time / 60) === t / 60}
                          onClick={() => {
                            play(false);
                            seek(t);
                          }}
                        >
                          {clock(t)}
                        </button>
                      ))}
                    </div>
                    <button
                      className="demo-action"
                      onClick={() => {
                        play(false);
                        save({ id, time });
                        review(true);
                      }}
                    >
                      <Bookmark size={15} />
                      Salvar trecho
                    </button>
                    {saved && (
                      <button
                        className="demo-return"
                        onClick={() => {
                          play(false);
                          review(true);
                        }}
                      >
                        <Check size={15} />
                        Ver salvo · {clock(saved.time)}
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            {tab === 3 && (
              <>
                <h3>{current.name} · Full HD</h3>
                <div
                  className="demo-lens"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    locate(e);
                  }}
                  onPointerMove={locate}
                  tabIndex={0}
                  role="group"
                  aria-label="Lupa. Use as setas para mover."
                  onKeyDown={(e) => {
                    if (!e.key.startsWith('Arrow')) return;
                    e.preventDefault();
                    move(
                      lens.map((n, i) =>
                        Math.min(
                          100,
                          Math.max(
                            0,
                            n +
                              (e.key === ['ArrowRight', 'ArrowDown'][i]
                                ? 5
                                : e.key === ['ArrowLeft', 'ArrowUp'][i]
                                  ? -5
                                  : 0),
                          ),
                        ),
                      ),
                    );
                  }}
                >
                  <Street id={id} />
                  <div
                    style={{
                      clipPath: `circle(20% at ${lens[0]}% ${lens[1]}%)`,
                      transformOrigin: lens.join('% ') + '%',
                    }}
                  >
                    <div
                      style={{
                        transform: 'scale(' + zoom + ')',
                        transformOrigin: lens.join('% ') + '%',
                      }}
                    >
                      <Street id={id} />
                    </div>
                  </div>
                </div>
                <div className="demo-hours">
                  <button
                    aria-label="Reduzir zoom"
                    disabled={zoom === 1}
                    onClick={() => magnify(zoom - 1)}
                  >
                    <Minus />
                  </button>
                  {zoom}×
                  <button
                    aria-label="Aumentar zoom"
                    disabled={zoom === 4}
                    onClick={() => magnify(zoom + 1)}
                  >
                    <Plus />
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="demo-home" />
        </div>
      </div>
      <div className="app-features" role="group" aria-label="Recursos do aplicativo">
        {tabs.map(({ label, Icon }, i) => (
          <button
            key={label}
            aria-label={i === 2 ? 'Gravação em nuvem' : label}
            aria-pressed={tab === i}
            onClick={() => go(i)}
          >
            <span>
              <Icon />
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="demo-hint" aria-live="polite">
        {tab === 0 && open
          ? 'Consulte as gravações ou volte à lista de câmeras.'
          : tab === 2 && archive
            ? 'O trecho fica disponível até recarregar a demonstração.'
            : tabs[tab].hint}
        <small>Demonstração com dados fictícios</small>
      </div>
    </div>
  );
}
