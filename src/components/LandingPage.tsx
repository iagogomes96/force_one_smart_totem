'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { preload } from 'react-dom';
import {
  ArrowDown,
  ArrowRight,
  Eye,
  Network,
  Users,
  Building2,
  Plus,
  Minus,
  Link2,
  SlidersHorizontal,
  ChartNoAxesColumnIncreasing,
  PersonStanding,
  Car,
  CircleAlert,
  ShieldCheck,
  MessageCircle,
  Instagram,
} from 'lucide-react';
import { AppTour } from './AppTour';
import { LeadModal } from './LeadModal';
import { NearbyImage, Comparison, Explorer, StreetMap, scenes } from './Experience';
import { NetworkStage, CasePhoto } from './NetworkStage';
import { ApplicationCity } from './ApplicationCity';
import { IndicatorMap } from './IndicatorMap';
import { Expansion, AnswerWaves, Skyline } from './FinalArtwork';
import { Motion } from './Motion';
import { applications, projectTypes, questions, stats } from '@/lib/content';
import { track } from '@/lib/analytics';
import { assetPath, siteConfig, sitePath } from '@/lib/site-config';

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span />
      {children}
    </p>
  );
}
export default function LandingPage() {
  preload(assetPath('/assets/hero-background-mobile.webp'), {
    as: 'image',
    media: '(max-width: 767px)',
    fetchPriority: 'high',
  });
  preload(assetPath('/assets/smart-totem-mobile.webp'), {
    as: 'image',
    media: '(max-width: 767px)',
    fetchPriority: 'high',
  });

  const [project, setProject] = useState('');
  const [scene, selectScene] = useState<number | null>(null);
  const leadTrigger = useRef<HTMLElement | null>(null);
  const [modal, setModal] = useState(false),
    [headerVisible, setHeaderVisible] = useState(false),
    [stickyLabel, setStickyLabel] = useState('Solicitar projeto'),
    [stickyBottom, setStickyBottom] = useState(12),
    [faq, setFaq] = useState(0),
    [previewCase, setPreviewCase] = useState<number | null>(null),
    [application, setApplication] = useState<number | null>(null);
  useEffect(() => {
    window.dispatchEvent(new Event('project-ready'));
    const update = () => {
      const nextSection = document.getElementById('problema');
      const footer = document.getElementById('footer');
      const heroEnd = nextSection?.offsetTop;
      const footerRect = footer?.getBoundingClientRect();
      setHeaderVisible(
        Boolean(
          heroEnd &&
          footerRect &&
          window.scrollY >= heroEnd - 1 &&
          footerRect.top >= window.innerHeight,
        ),
      );
      if (footerRect) {
        setStickyBottom(Math.max(12, window.innerHeight - footerRect.top + 32));
      }

      const sectionCtas = [
        ['hero', 'Solicitar projeto'],
        ['produto', 'Quero conhecer o Smart Totem'],
        ['colaborativa', 'Segurança Colaborativa'],
        ['aplicacoes', 'Quero avaliar meu projeto'],
        ['aplicativo', 'Quero conhecer o Smart Totem'],
        ['duvidas', 'Quero avaliar minha região'],
        ['projeto', 'Quero avaliar minha região'],
        ['conexao', 'Quero avaliar minha região'],
      ] as const;
      const readingLine = window.innerHeight * 0.45;
      const activeCta = sectionCtas
        .slice()
        .reverse()
        .find(([id]) => {
          const section = document.getElementById(id);
          return section && section.offsetTop - window.scrollY <= readingLine;
        });
      if (activeCta) setStickyLabel(activeCta[1]);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const open = (event: string, trigger?: HTMLElement) => {
    leadTrigger.current = trigger || (document.activeElement as HTMLElement);
    track(event);
    track('lead_modal_open');
    setModal(true);
  };
  const close = () => {
    setModal(false);
    track('lead_modal_close');
  };
  const cta = (
    label = 'Quero conhecer o Smart Totem',
    event = 'conversion_cta_click',
    className = '',
  ) => (
    <button
      className={`button ${className}`}
      data-project-cta=""
      onClick={(click) => {
        click.currentTarget.focus();
        open(event, click.currentTarget);
      }}
    >
      <span key={label} className="cta-label">
        {label}
      </span>
      <ArrowRight size={20} aria-hidden="true" />
    </button>
  );
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      {headerVisible && (
        <header className="site-header visible">
          <div className="container header-inner">
            <a href="#hero" aria-label="Force One, início">
              <Image
                src={assetPath('/assets/brand-640.webp')}
                alt="Force One Security & Technology"
                width={256}
                height={67}
                loading="eager"
                className="brand-logo"
              />
            </a>
            {cta('Solicitar projeto', 'header_cta_click', 'button-outline')}
          </div>
        </header>
      )}
      <main id="conteudo">
        <div className="ambient" aria-hidden="true" />
        <section className="hero" id="hero">
          <div className="hero-background-motion" aria-hidden="true">
            <picture>
              <source
                media="(max-width: 767px)"
                srcSet={assetPath('/assets/hero-background-mobile.webp')}
              />
              <Image
                src={assetPath('/assets/hero-background.webp')}
                alt=""
                fill
                loading="eager"
                decoding="sync"
                fetchPriority="high"
              />
            </picture>
          </div>
          <div className="hero-visual">
            <span className="hero-glow" aria-hidden="true" />
            <picture>
              <source
                media="(max-width: 767px)"
                srcSet={assetPath('/assets/smart-totem-mobile.webp')}
              />
              <Image
                className="hero-image"
                src={assetPath('/assets/smart-totem.webp')}
                alt="Smart Totem Force One com câmeras e tecnologia Bastian em uma rua à noite"
                fill
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                quality={68}
                sizes="(max-width: 767px) 60vw, 50vw"
              />
            </picture>
          </div>
          <div className="container hero-content">
            <div className="hero-copy">
              <div className="hero-brand">
                <picture>
                  <source media="(max-width: 767px)" srcSet={assetPath('/assets/brand-400.webp')} />
                  <Image
                    src={assetPath('/assets/brand-640.webp')}
                    width={640}
                    height={152}
                    alt="Force One"
                    loading="eager"
                    fetchPriority="low"
                  />
                </picture>
                <span>Smart Totem</span>
              </div>
              <h1>
                Uma câmera monitora
                <br /> um ponto.
                <em>
                  Uma rede ajuda a
                  <br /> proteger uma região.
                </em>
              </h1>
              <p className="lead">
                Segurança colaborativa, tecnologia Bastian e inteligência conectando patrimônio,
                pessoas e cidades.
              </p>
              <div id="hero-cta">{cta('Solicitar projeto', 'hero_cta_click')}</div>
              <a className="explore-link" href="#problema">
                <span>
                  <ArrowDown size={17} />
                </span>
                Entenda como uma rede pode ampliar a segurança da sua região
              </a>
              <div className="hero-capabilities">
                {[
                  [Eye, 'Monitora'],
                  [Network, 'Conecta'],
                  [Users, 'Protege'],
                  [Building2, 'Cidades mais seguras'],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof Eye;
                  return (
                    <div key={String(label)}>
                      <I size={22} />
                      <span>{String(label)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
        <section className="problem section" id="problema">
          <div className="container">
            <div className="problem-grid">
              <div className="problem-copy">
                <div className="reveal">
                  <Eyebrow>O ponto cego da segurança</Eyebrow>
                  <h2>
                    Seu sistema
                    <br /> enxerga <em>até onde?</em>
                  </h2>
                  <p className="lead">
                    Você monitora o portão.
                    <br /> Mas o que acontece antes de alguém
                    <br /> chegar até ele?
                  </p>
                </div>
                <div className="problem-steps">
                  {[
                    [Eye, 'Você vê quem chega.'],
                    [PersonStanding, 'Mas talvez não veja quem estava observando antes.'],
                    [Car, 'Ou o veículo que permaneceu alguns metros adiante.'],
                    [CircleAlert, 'O que acontece fora do seu campo de visão também importa.'],
                  ].map(([Icon, text], i) => {
                    const I = Icon as typeof Eye;
                    return (
                      <div className="problem-step" key={String(text)}>
                        <span className="problem-step-icon">
                          <I />
                        </span>
                        <p className={i === 3 ? 'problem-conclusion' : ''}>{String(text)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <Comparison />
            </div>
            <div className="section-end reveal">
              O problema não é apenas ter uma câmera.
              <strong>É até onde ela consegue enxergar.</strong>
            </div>
          </div>
        </section>
        <section className="product section" id="produto">
          <div className="product-background" aria-hidden="true">
            <NearbyImage
              src={assetPath('/assets/product-background.webp')}
              alt=""
              fill
              sizes="100vw"
              quality={65}
            />
          </div>
          <div className="container">
            <div className="product-grid">
              <div className="product-copy">
                <div className="reveal">
                  <Eyebrow>Conheça o Force One Smart Totem</Eyebrow>
                  <h2>
                    Um novo ponto
                    <br /> de inteligência
                    <br /> <em>para a sua região.</em>
                  </h2>
                  <p className="lead">
                    Monitoramento em alta definição, conectividade,
                    <br className="product-copy-break" /> acesso remoto e tecnologia preparada para
                    <br className="product-copy-break" /> construir uma rede de segurança mais
                    ampla.
                  </p>
                </div>
                {cta()}
                <p className="product-closing-copy reveal">
                  <span>Não é apenas um ponto de monitoramento.</span>
                  <strong>É o começo de uma rede.</strong>
                </p>
              </div>
              <Explorer />
            </div>
          </div>{' '}
        </section>
        <section className="numbers section" id="numeros">
          <div className="container">
            <div className="section-intro reveal">
              <Eyebrow>Presença que gera confiança</Eyebrow>
              <h2>
                Uma rede que
                <br /> <em>já está nas ruas.</em>
              </h2>
              <p className="lead">
                Cada instalação amplia a presença da Force One
                <br className="numbers-copy-break" /> e fortalece a construção de uma rede de
                <br className="numbers-copy-break" /> segurança mais conectada.
              </p>
            </div>
            <IndicatorMap />
            <div className="stats">
              {stats.map((stat) => (
                <div className="stat" key={stat.label}>
                  <div className="stat-number">
                    <em>+</em>
                    <span data-count={stat.value}>0</span>
                  </div>
                  <h3>{stat.label}</h3>
                  <p>
                    {stat.description.split('\n').map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
            <div className="section-end reveal">
              Números que representam mais do que equipamentos.
              <strong>Quanto maior a rede, maior o potencial da Segurança Colaborativa.</strong>
            </div>
          </div>
        </section>
        <StreetMap
          selected={scene}
          choose={(i) => {
            selectScene(i);
            setProject(scenes[i].type);
            setApplication([0, 3, 4][i]);
          }}
        />
        <section className="bastian section" id="bastian">
          <div className="container">
            <div className="split">
              <div className="reveal bastian-copy">
                <Eyebrow>Diferentes pontos. Uma camada de inteligência.</Eyebrow>
                <h2 className="bastian-title">
                  BASTIAN
                  <span>
                    A inteligência
                    <br /> por trás da rede.
                  </span>
                </h2>
                <p className="lead">
                  Bastian é a camada de tecnologia proprietária
                  <br /> desenvolvida pela Force One para conectar
                  <br /> recursos, dispositivos e serviços do ecossistema
                  <br /> Smart Totem, transformando pontos isolados
                  <br /> em uma infraestrutura mais inteligente.
                </p>
              </div>
              <NetworkStage />
            </div>
            <div className="pillars">
              {[
                [Link2, 'Conectividade', 'Dispositivos e pessoas em uma rede.'],
                [SlidersHorizontal, 'Controle', 'Mais visibilidade para a sua gestão.'],
                [Network, 'Inteligência', 'Conexões que ampliam o contexto.'],
                [
                  ChartNoAxesColumnIncreasing,
                  'Evolução',
                  'Uma infraestrutura pronta para crescer.',
                ],
              ].map(([Icon, title, text]) => {
                const I = Icon as typeof Eye;
                return (
                  <div key={String(title)}>
                    <I />
                    <div>
                      <h3>{String(title)}</h3>
                      <p>{String(text)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="bastian-thesis reveal">
              <span aria-hidden="true" />
              <p>
                A rede cresce. A tecnologia precisa crescer com ela.
                <strong>A inteligência não termina no Totem.</strong>
              </p>
            </div>
          </div>
        </section>
        <section className="ecosystem section" id="ecossistema">
          <div className="container">
            <div className="section-intro reveal">
              <Eyebrow>A inteligência não termina no Totem</Eyebrow>
              <h2 className="ecosystem-title">
                <span>Ecossistema público</span>
                <em>
                  Tecnologia privada preparada
                  <br /> para colaborar com
                  <br /> sistemas maiores.
                </em>
              </h2>
              <p className="lead">
                Quando tecnicamente compatível, homologada e autorizada,
                <br /> uma infraestrutura privada pode contribuir com programas
                <br /> públicos de videomonitoramento e segurança, ampliando
                <br /> a conexão entre cidade, tecnologia e colaboração.
              </p>
            </div>
            <NetworkStage city />
          </div>
        </section>
        <section className="applications section" id="aplicacoes">
          <div className="container">
            <div className="applications-intro">
              <div className="applications-copy">
                <Eyebrow>Tecnologia é importante</Eyebrow>
                <h2>
                  Mas ela precisa
                  <br /> funcionar{' '}
                  <em>
                    onde
                    <br /> a vida acontece.
                  </em>
                </h2>
                <p className="lead">
                  O Smart Totem pode ser aplicado em diferentes contextos para ampliar o
                  monitoramento externo, reforçar a presença de segurança e conectar pontos
                  estratégicos de uma região.
                </p>
                <div className="applications-copy-cta">
                  {cta('Quero avaliar meu projeto', 'applications_cta_click')}
                </div>
              </div>
              <div className="applications-showcase">
                <ApplicationCity highlight={previewCase ?? application} />
                <p>
                  Mais segurança
                  <br /> para pessoas,
                  <br /> lugares e conexões
                  <br /> <em>reais.</em>
                </p>
                <Image
                  src={assetPath('/assets/smart-totem-left.webp')}
                  alt="Smart Totem aplicado a cenários reais"
                  width={1024}
                  height={1536}
                />
              </div>
            </div>
            <div className="application-grid" data-selected={application}>
              {applications.map((item, i) => (
                <article
                  className={`application-card application-${i} ${application === i ? 'expanded' : ''}`}
                  key={item.title}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setPreviewCase(i);
                  }}
                  onPointerLeave={() => setPreviewCase(null)}
                  onFocus={() => setPreviewCase(i)}
                  onBlur={() => setPreviewCase(null)}
                >
                  <CasePhoto src={item.image} title={item.title} />
                  <div className="application-overlay" />
                  <div className="application-content">
                    <h3>
                      <span className="micro" aria-hidden="true">
                        Para <span>{item.title}</span>
                      </span>{' '}
                      {item.title}
                    </h3>
                    <p>{item.text}</p>
                    <button
                      aria-expanded={application === i}
                      aria-controls={`application-detail-${i}`}
                      aria-label={`Saiba mais: ${item.title}`}
                      onClick={(event) => {
                        if (window.matchMedia('(max-width: 1000px)').matches) {
                          event.currentTarget.closest('article')?.scrollIntoView({
                            block: 'nearest',
                            inline: 'start',
                            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                              ? 'instant'
                              : 'smooth',
                          });
                        }
                        setApplication(application === i ? null : i);
                        const linked = [0, 3, 4].indexOf(i);
                        if (application !== i) {
                          selectScene(linked < 0 ? null : linked);
                          setProject(projectTypes[[0, 1, 3, 2, 4][i]]);
                        }
                      }}
                    >
                      {application === i ? <Minus /> : <ArrowRight />}
                    </button>
                    <p
                      className="application-detail"
                      id={`application-detail-${i}`}
                      hidden={application !== i}
                    >
                      {item.detail}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <div className="applications-mobile-cta">
              {cta('Quero avaliar meu projeto', 'applications_cta_click')}
            </div>
          </div>
        </section>
        <section className="app-access section" id="aplicativo">
          <div className="container">
            <div className="split">
              <div className="reveal">
                <Eyebrow>Na rua. Com você.</Eyebrow>
                <h2 className="app-access-title">
                  O Smart Totem está
                  <br /> na rua. Mas a informação
                  <br /> <em>pode estar com você.</em>
                </h2>
                <p className="lead app-access-lead">
                  Acompanhe os pontos vinculados ao seu projeto, consulte
                  <br /> imagens ao vivo e acesse gravações através
                  <br /> do aplicativo disponibilizado pela Force One. Segurança
                  <br /> e controle na palma da sua mão.
                </p>
                {cta(undefined, 'app_cta_click')}
              </div>
              <AppTour scene={scene} />
            </div>
            <div className="section-end reveal">
              A câmera está onde a segurança precisa estar.
              <strong>O acesso está onde você estiver.</strong>
            </div>
          </div>
        </section>
        <section className="objections section" id="duvidas">
          <AnswerWaves active={faq} />
          <div className="container">
            <div className="reveal">
              <Eyebrow>Antes de decidir, é natural ter perguntas</Eyebrow>
              <h2>
                Dúvidas que fazem sentido.
                <br /> <em>Respostas que dão clareza.</em>
              </h2>
            </div>
            <div className="faq-layout">
              <div className="faq-list">
                {questions.map((item, i) => (
                  <div className={`faq-item ${faq === i ? 'active' : ''}`} key={item.question}>
                    <h3>
                      <button
                        id={`faq-trigger-${i}`}
                        aria-expanded={faq === i}
                        aria-controls={`faq-answer-${i}`}
                        onClick={(event) => {
                          const mobile = window.matchMedia('(max-width: 767px)').matches;
                          if (faq === i) {
                            setFaq(-1);
                            return;
                          }
                          const trigger = event.currentTarget;
                          setFaq(i);
                          if (mobile)
                            requestAnimationFrame(() => {
                              if (
                                trigger.getBoundingClientRect().top < 78 ||
                                trigger.closest('.faq-item')!.getBoundingClientRect().bottom >
                                  window.innerHeight - 84
                              ) {
                                trigger.scrollIntoView({
                                  block: 'start',
                                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
                                    .matches
                                    ? 'instant'
                                    : 'smooth',
                                });
                              }
                            });
                          track('objection_open', { question_index: i });
                        }}
                      >
                        <span className="faq-dot" />
                        {item.question}
                        {faq === i ? <Minus size={19} /> : <Plus size={19} />}
                      </button>
                    </h3>
                    <div
                      id={`faq-answer-${i}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${i}`}
                      hidden={faq !== i}
                      className="faq-answer"
                    >
                      <span className="answer-title">{item.title}</span>
                      <h3>{item.headline}</h3>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="inline-cta">
              <p>
                Segurança eficiente raramente depende de uma única barreira.
                <br /> <strong>Ela é construída em camadas.</strong>
              </p>
              {cta('Quero avaliar minha região')}
            </div>
          </div>
        </section>
        <section className="conversion section" id="projeto">
          <Expansion />
          <div className="container">
            <div className="conversion-copy reveal">
              <Eyebrow>Vamos olhar para a sua região</Eyebrow>
              <h2>
                Sua região
                <br /> <em>pode ser a próxima.</em>
              </h2>
              <p className="lead">
                Uma câmera monitora um ponto.
                <br /> Uma rede ajuda a proteger uma região.
              </p>
              <p>
                A Force One vai entender o seu cenário e avaliar a aplicação do Smart Totem para a
                sua região.
              </p>

              {cta('Quero avaliar minha região')}
              <span className="conversion-note">Simulação ilustrativa de expansão da rede.</span>
            </div>
          </div>
        </section>
        <section className="closing section" id="conexao">
          <Skyline />
          <div className="closing-message reveal">
            <p className="closing-kicker">Force One Smart Totem</p>
            <h2 className="closing-title">
              <span>O futuro da segurança </span>
              <span>não está em um único ponto. </span>
              <em>Está na conexão entre eles.</em>
            </h2>
            <p className="closing-statement">Segurança colaborativa começa pela conexão.</p>
            {cta('Quero avaliar minha região')}
          </div>
        </section>
      </main>
      <footer className="footer" id="footer">
        <div className="container footer-grid">
          <a className="footer-brand" href="#hero" aria-label="Voltar ao início">
            <Image
              src={assetPath('/assets/brand-640.webp')}
              alt="Force One Security & Technology"
              width={640}
              height={152}
              loading="eager"
              fetchPriority="low"
            />
          </a>
          <div className="footer-content">
            <nav aria-label="Links do rodapé">
              <a
                href={sitePath(siteConfig.links.privacyUrl)}
                onClick={() => track('privacy_click')}
              >
                <ShieldCheck />{' '}
                <span>
                  <span className="privacy-prefix">Política de </span>Privacidade
                </span>
              </a>
              <button onClick={(click) => open('footer_contact_click', click.currentTarget)}>
                <MessageCircle /> <span>Contato</span>
              </button>
              <a
                href={siteConfig.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('footer_instagram_click')}
              >
                <Instagram /> <span>Instagram</span>
              </a>
            </nav>
            <div className="footer-bottom">
              <p>© 2026 Force One Security & Technology.</p>
              <a
                className="nebulabs-link"
                href={siteConfig.links.nebulabsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Desenvolvido por</span>
                <Image
                  src={assetPath('/assets/nebulabs-logo.svg')}
                  alt="Nebulabs"
                  width={120}
                  height={30}
                  loading="eager"
                  fetchPriority="low"
                />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <div
        className="sticky-cta"
        style={
          modal
            ? { display: 'none' }
            : { bottom: `max(${stickyBottom}px, env(safe-area-inset-bottom))` }
        }
      >
        {cta(stickyLabel, 'sticky_cta_click')}
      </div>
      {modal && (
        <LeadModal initialType={project} onClose={close} returnFocusTo={leadTrigger.current} />
      )}
      <Motion />
    </>
  );
}
