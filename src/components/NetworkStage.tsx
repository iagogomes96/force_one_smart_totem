import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { assetPath } from '@/lib/site-config';
import { roles } from './Experience';

export function CasePhoto({ src, title }: { src: string; title: string }) {
  const [fallback, useFallback] = useState(false);
  const [near, setNear] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const node = image.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1000px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <Image
      ref={image}
      src={fallback ? src.replace(/\.webp$/, '.jpg') : src}
      loading={near ? 'eager' : 'lazy'}
      onError={() => useFallback(true)}
      fill
      alt={title + ': Smart Totem aplicado ao contexto'}
    />
  );
}

const programs = [
  [
    'Smart Sampa',
    'Infraestrutura municipal de videomonitoramento com possibilidade de integração de câmeras privadas dentro dos critérios do programa.',
  ],
  [
    'Muralha Paulista',
    'Programa estadual estruturado para receber dados e sensores de colaboradores voluntários, ampliando a abrangência das informações.',
  ],
  [
    'Olho de Hórus',
    'Programa municipal de Praia Grande que permite integração voluntária de câmeras particulares ao monitoramento da cidade.',
  ],
];
const cityMarks = ['smart-sampa', 'muralha-paulista', 'olho-horus'];
const systems = [
  ['Smart Totem', 'totem', 'north'],
  ['App', 'app', 'east'],
  ['Rede', 'network', 'south'],
  ['Integrações', 'integrations', 'west'],
];

export function NetworkStage({ city = false }: { city?: boolean }) {
  const [index, select] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  useEffect(() => {
    const art = stage.current!.querySelector('.network-art')!;
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.38) return;
        art.classList.add('deployed');
        reveal.disconnect();
      },
      { threshold: 0.38 },
    );
    reveal.observe(art);
    return () => reveal.disconnect();
  }, []);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' },
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const links = city
    ? [
        'M50 48 V12',
        'M50 48 H35 Q33 48 31.5 50 L19.5 66 Q18 68 18 71 V80',
        'M50 48 H65 Q67 48 68.5 50 L80.5 66 Q82 68 82 71 V80',
      ]
    : ['M50 50 V14', 'M50 50 H84', 'M50 50 V86', 'M50 50 H16'];
  const nodes = city
    ? programs.map(([name, detail], i) => ({
        name,
        detail,
        mark: 'program-' + cityMarks[i],
        pos: 'city-' + i,
      }))
    : systems.map(([name, mark, pos]) => ({
        name,
        detail: roles[name],
        mark: 'bastian-icon-' + mark,
        pos,
      }));
  const active = nodes[index];
  const highlighted = preview ?? index;
  const info = city ? 'program-info' : 'role-info';
  return (
    <div ref={stage} className={'network-stage ' + (city ? 'city' : 'chip')}>
      <div className="network-art" data-highlight={highlighted}>
        <div className="network-plate">
          <Image
            src={assetPath('/assets/' + (city ? 'ecosystem-city' : 'bastian-titanium') + '.webp')}
            alt=""
            fill
          />
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map((d, i) => (
            <g key={d} className={highlighted === i ? 'powered' : ''}>
              <path d={d} pathLength="1" />
              <path className="wire-pulse" d={d} pathLength="1" />
              {city && <circle cx={[50, 25.5, 74.5][i]} cy={[30, 58, 58][i]} r=".68" />}
            </g>
          ))}
        </svg>
        <div className="network-core" aria-label="Bastian" role="img">
          <i />
          <i />
          {near && (
            <span
              style={{ maskImage: 'url(' + assetPath('/assets/mark-logo-bastian.webp') + ')' }}
            />
          )}
        </div>
        {nodes.map(({ name, mark, pos }, i) => (
          <button
            type="button"
            key={pos}
            aria-label={name}
            aria-controls={info}
            aria-pressed={index === i}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setPreview(i);
            }}
            onPointerLeave={() => setPreview(null)}
            onFocus={(event) => {
              if (event.currentTarget.matches(':focus-visible')) {
                event.currentTarget.parentElement?.classList.add('deployed', 'keyboard-ready');
              }
              setPreview(i);
            }}
            onBlur={() => setPreview(null)}
            onClick={() => {
              select(i);
              if (!city || !window.matchMedia('(max-width: 767px)').matches) return;
              stage.current?.querySelector('.program-info')?.scrollIntoView({
                block: 'nearest',
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              });
            }}
            className={'station ' + (city ? '' : 'orbit-label ') + pos}
          >
            <span>
              {city ? (
                near && (
                  <i
                    style={{
                      maskImage: 'url(' + assetPath('/assets/mark-' + mark + '.webp') + ')',
                    }}
                  />
                )
              ) : (
                <Image
                  src={assetPath('/assets/mark-' + mark + '.webp')}
                  alt=""
                  width={72}
                  height={72}
                />
              )}
            </span>
            {!city && <b>{name}</b>}
          </button>
        ))}
      </div>
      <div className={info} id={info} aria-live="polite">
        <div key={active.name}>
          <strong>{active.name}</strong>
          <p>{active.detail}</p>
        </div>
      </div>
    </div>
  );
}
