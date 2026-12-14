import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Building2, Store, Camera, Wifi, Layers, Plus, House } from 'lucide-react';
import { assetPath } from '@/lib/site-config';

// Keep distant images out of the initial network queue. Preserve their layout before loading.
export function NearbyImage(props: React.ComponentProps<typeof Image>) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  return (
    <span
      ref={ref}
      className={props.className}
      style={props.fill ? { position: 'absolute', inset: 0 } : { display: 'block' }}
    >
      {near && (
        <Image
          {...props}
          className={undefined}
          style={{ objectFit: 'inherit', width: '100%', height: '100%' }}
          loading="eager"
        />
      )}
    </span>
  );
}

export function Signal({ full = false }: { full?: boolean }) {
  return (
    <svg
      className="signal"
      aria-hidden="true"
      viewBox="0 0 420 236"
      preserveAspectRatio="xMidYMid slice"
    >
      {[
        'M139 14L180 63L216 80L246 36L282 69L315 32',
        'M180 63L188 16L246 36L216 80L282 105L356 107',
        ...(full ? ['M216 80L149 162L264 197L356 107L399 162L282 105L149 162'] : []),
      ].map((d) => (
        <g key={d}>
          <path d={d} />
          <path className="beam" d={d} />
        </g>
      ))}
      {[
        [180, 63],
        [216, 80],
        [246, 36],
        [282, 69],
        [282, 105],
        [356, 107],
        ...(full
          ? [
              [149, 162],
              [264, 197],
              [399, 162],
            ]
          : []),
      ].map(([x, y], i) => (
        <circle
          key={x + '-' + y}
          cx={x}
          cy={y}
          r="1.65"
          style={{ animationDelay: i * 150 + 'ms' }}
        />
      ))}
    </svg>
  );
}
const features = [
  [
    'Câmeras',
    'Veja os detalhes da entrada em Full HD e consulte os registros com a gravação em nuvem.',
    Camera,
  ],
  [
    'Conectividade',
    'A conexão permite consultar as imagens dos pontos vinculados ao seu projeto pelo aplicativo.',
    Wifi,
  ],
  [
    'Bastian',
    'A tecnologia da Force One conecta o equipamento a outros pontos e serviços compatíveis.',
    Layers,
  ],
] as const;
export function Explorer() {
  const [active, set] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!loaded || !stage.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [loaded]);
  return (
    <div className="explorer" data-active={active} data-scan={visible}>
      <div ref={stage} className="scan-stage">
        <NearbyImage
          className="render"
          onLoad={() => setLoaded(true)}
          onError={() => setVisible(true)}
          src={assetPath('/assets/smart-totem.webp')}
          alt="Smart Totem Force One"
          width={400}
          height={600}
        />
        <span className="scan-beam" aria-hidden="true" />
      </div>
      <div className="pins" role="group" aria-label="Explore o Smart Totem">
        {features.map(([title, , Icon], i) => (
          <button key={title} aria-pressed={active === i} onClick={() => set(i)}>
            <Icon size={19} />
            {title}
            <Plus size={15} />
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <span key={active}>
          <strong>{features[active][0]}</strong> {features[active][1]}
        </span>
      </p>
    </div>
  );
}
export const scenes = [
  {
    name: 'Condomínio',
    type: 'Condomínio',
    Icon: Building2,
    x: 34,
    y: 33,
    alone: 'O ponto registra a chegada ao portão.',
    more: 'Um segundo ângulo na esquina ajuda a entender o trajeto até o portão.',
  },
  {
    name: 'Comércio',
    type: 'Comércio',
    Icon: Store,
    x: 76,
    y: 45,
    alone: 'O ponto mostra a entrada da loja.',
    more: 'Imagens de outro ponto na rua podem contextualizar o movimento antes da abertura da loja.',
  },
  {
    name: 'Vizinhança',
    type: 'Projeto de vizinhança',
    Icon: House,
    x: 49,
    y: 75,
    alone: 'Um ponto mostra apenas um trecho da calçada.',
    more: 'Pontos em ruas próximas permitem comparar o que aconteceu em dois cruzamentos.',
  },
];
export function StreetMap({
  selected,
  choose,
}: {
  selected: number | null;
  choose: (i: number) => void;
}) {
  const [network, show] = useState(false);
  const current = selected ?? 0;
  const scene = scenes[current];
  return (
    <section className="street section" id="colaborativa">
      <div className="container">
        <div>
          <p className="eyebrow">
            <span />
            Segurança colaborativa
          </p>
          <h2>
            O que muda quando <em>os pontos se conectam?</em>
          </h2>
          <div className="switches" role="group" aria-label="Comparar alcance">
            {['Ponto isolado', 'Rede colaborativa'].map((label, i) => (
              <button key={label} aria-pressed={network === !!i} onClick={() => show(!!i)}>
                {label}
              </button>
            ))}
          </div>
          <div className="scene-detail">
            <strong>{scene.name}</strong>
            <p className="explain" aria-live="polite" aria-atomic="true">
              <span key={scene.name + network}>
                <span className="scene-sr">{scene.name}. </span>
                {network ? scene.more : scene.alone}
              </span>
            </p>
          </div>
        </div>
        <div className="atlas" data-network={network}>
          <div className="atlas-photo" aria-hidden="true">
            <Image src={assetPath('/assets/collaborative-background.webp')} alt="" fill />
            <div className="atlas-frame">
              <div className="atlas-focus" style={{ left: scene.x + '%', top: scene.y + '%' }} />
            </div>
          </div>
          <span
            className="wave"
            aria-hidden="true"
            key={current + '-' + network}
            style={{ left: scene.x + '%', top: scene.y + '%' }}
          />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {scenes.map((source, origin) => (
              <g key={source.name} data-active={network && current === origin}>
                {scenes.map((target, i) => {
                  if (i === origin) return null;
                  const midX = (source.x + target.x) / 2;
                  const midY = (source.y + target.y) / 2;
                  const bend = origin + i === 1 ? [0, -13] : origin + i === 2 ? [-14, 2] : [14, 6];
                  const route = `M${source.x} ${source.y} Q${midX + bend[0]} ${midY + bend[1]} ${target.x} ${target.y}`;
                  return (
                    <g key={target.name} data-target={i}>
                      <path className="route" pathLength="1" d={route} />
                      <path className="packet" pathLength="1" d={route} />
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
          {scenes.map(({ name, Icon, x, y }, i) => (
            <button
              key={name}
              style={{ left: x + '%', top: y + '%' }}
              aria-pressed={i === current}
              onClick={() => choose(i)}
            >
              <Icon size={16} />
              {name}
            </button>
          ))}
          <small>Mapa ilustrativo · Sem indicação de cobertura</small>
        </div>
      </div>
    </section>
  );
}
export const roles: Record<string, string> = {
  'Smart Totem': 'Registra imagens do ponto instalado e as disponibiliza aos serviços do projeto.',
  App: 'Permite consultar câmeras e gravações dos pontos vinculados.',
  Rede: 'Conecta pontos para que a equipe possa comparar diferentes ângulos.',
  Integrações:
    'A conexão com sistemas externos depende de compatibilidade técnica, autorização e homologação.',
};
function Options({
  labels,
  value,
  set,
}: {
  labels: string[];
  value: number;
  set: (i: number) => void;
}) {
  return (
    <div className="switches">
      {labels.map((label, i) => (
        <button key={label} aria-pressed={i === value} onClick={() => set(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}
// Horizontal angle in plan view. The photo projects the field across the curb into the near lane.
const gateAngle = 110;
const halfAngle = (gateAngle * Math.PI) / 360;
const reach = 45;
const spread = Number((reach * Math.sin(halfAngle)).toFixed(3));
const edgeY = (23 + reach * Math.cos(halfAngle)).toFixed(3);
const planCone = `M172 23L${172 - spread} ${edgeY}A${reach} ${reach} 0 0 0 ${172 + spread} ${edgeY}Z`;
const gateCone = 'M171 99 C235 145 289 226 363 272 C312 314 163 329 71 291 Q119 177 171 99Z';

export function Comparison() {
  const [view, set] = useState(0);
  return (
    <>
      <figure className="gate-photo" data-wide={!!view}>
        <div className="gate-stage">
          <NearbyImage
            src={assetPath('/assets/background-condominio-v2.webp')}
            fill
            alt="Câmera acima do portão de um condomínio à noite"
          />
          <svg viewBox="0 0 580 326" aria-hidden="true">
            <defs>
              <radialGradient id="scope" gradientUnits="userSpaceOnUse" cx="171" cy="99" r="237">
                <stop stopColor="#67ffaf" stopOpacity=".65" />
                <stop offset=".48" stopColor="#19ef86" stopOpacity=".26" />
                <stop offset=".86" stopColor="#11d876" stopOpacity=".13" />
                <stop offset="1" stopColor="#5bffa2" stopOpacity=".32" />
              </radialGradient>
              <filter id="scope-soften" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
              <mask id="outside">
                <rect width="580" height="326" fill="white" />
                <path d={gateCone} fill="black" filter="url(#scope-soften)" />
                <circle cx="170" cy="96" r="17" fill="black" />
              </mask>
            </defs>
            <rect className="blind" width="580" height="326" mask="url(#outside)" fill="#070d0a" />
            <path
              className="cone-light"
              d={gateCone}
              fill="url(#scope)"
              filter="url(#scope-soften)"
            />
            <path
              className="cone-line"
              pathLength="1"
              d={gateCone}
              fill="none"
              stroke="#77ffb2"
              strokeOpacity=".5"
              strokeWidth=".7"
            />
            <circle className="lens" cx="170" cy="96" r="17" fill="none" stroke="#60ff9e" />
            <g className="blind-marks" stroke="#ffcc79" fill="none" strokeDasharray="4 3">
              <ellipse cx="340" cy="205" rx="19" ry="40" />
              <ellipse cx="500" cy="204" rx="34" ry="31" />
            </g>
          </svg>
          <span className="gate-label">Portão em foco</span>
          <span aria-hidden={!view} className="blind-label">
            Pontos cegos
          </span>
        </div>
      </figure>
      <div className="comparison-demo">
        <Options labels={['Visão do portão', 'Visão do entorno']} value={view} set={set} />
        <svg viewBox="0 0 380 100" aria-hidden="true">
          <path d="M10 12H142V23H202V12H370 M10 51H370 M10 92H370" stroke="#829a8a" fill="none" />
          <path d="M10 72H370" stroke="#829a8a" strokeDasharray="14 10" />
          <path d={planCone} fill="#39e87950" stroke="#39e879" />
          {!!view && (
            <path d="M232 32H370V89H232Z" fill="#ffcc7918" stroke="#ffcc79" strokeDasharray="4 3" />
          )}
          <circle cx="172" cy="23" r="5" fill="white" />
          {!!view && <circle cx="324" cy="45" r="5" fill="white" />}
        </svg>
        <p aria-live="polite">
          {view
            ? 'A pessoa na calçada e o carro ficam fora desse ângulo. Na rede colaborativa, outro ponto pode mostrar a aproximação.'
            : 'A câmera mostra quem passa pelo portão. Selecione o entorno para ver o que fica de fora.'}{' '}
          <small>Campo de visão ilustrativo de {gateAngle}°.</small>
        </p>
      </div>
    </>
  );
}
