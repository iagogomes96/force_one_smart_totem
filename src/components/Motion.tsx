'use client';

import { useEffect } from 'react';

export function Motion() {
  useEffect(() => {
    let disposed = false;
    let started = false;
    let revertMotion: (() => void) | undefined;

    const initializeMotion = async () => {
      if (started || disposed) return;
      started = true;

      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      const media = gsap.matchMedia();
      media.add(
        '(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)',
        () => {
          const cursor = document.createElement('div');
          cursor.className = 'signal-pointer';
          cursor.setAttribute('aria-hidden', 'true');
          document.body.append(cursor);
          const followX = gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3.out' });
          const followY = gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3.out' });
          const trail = [0.28, 0.36, 0.44].map((duration, index) => {
            const dot = document.createElement('div');
            dot.className = 'signal-pointer trail';
            dot.style.scale = String(1 - index * 0.24);
            dot.setAttribute('aria-hidden', 'true');
            document.body.append(dot);
            return {
              dot,
              x: gsap.quickTo(dot, 'x', { duration, ease: 'power3.out' }),
              y: gsap.quickTo(dot, 'y', { duration, ease: 'power3.out' }),
            };
          });
          const cleanups = gsap.utils
            .toArray<HTMLElement>(
              '#hero,.atlas,.explorer,.network-stage,.application-card,.closing .button',
            )
            .map((panel) => {
              const move = (event: PointerEvent) => {
                if (event.pointerType !== 'mouse') return;
                const rect = panel.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;
                panel.style.setProperty('--px', String(x - 0.5));
                panel.style.setProperty('--py', String(y - 0.5));
                if (panel.matches('.atlas,.explorer,.network-stage')) {
                  if (!cursor.classList.contains('live')) {
                    gsap.set([cursor, ...trail.map(({ dot }) => dot)], {
                      x: event.clientX,
                      y: event.clientY,
                    });
                  }
                  for (const { dot, x, y } of trail) {
                    dot.classList.add('live');
                    x(event.clientX);
                    y(event.clientY);
                  }
                  cursor.classList.add('live');
                  cursor.classList.toggle('over', !!(event.target as Element).closest('button'));
                  followX(event.clientX);
                  followY(event.clientY);
                }
              };
              const leave = () => {
                cursor.classList.remove('live');
                trail.forEach(({ dot }) => dot.classList.remove('live'));
                panel.style.removeProperty('--px');
                panel.style.removeProperty('--py');
              };
              panel.addEventListener('pointermove', move);
              panel.addEventListener('pointerleave', leave);
              return () => {
                leave();
                panel.removeEventListener('pointermove', move);
                panel.removeEventListener('pointerleave', leave);
              };
            });
          return () => {
            cleanups.forEach((clean) => clean());
            cursor.remove();
            trail.forEach(({ dot }) => dot.remove());
          };
        },
      );
      revertMotion = () => media.revert();

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const context = gsap.context(() => {
          const entry = (trigger: Element | string) => ({ trigger, start: 'top 93%' });
          const panels = '.gate-photo, .atlas';
          gsap.utils
            .toArray<HTMLElement>(
              '.section .reveal, .street .container > div:first-child, .comparison-demo, ' + panels,
            )
            .forEach((element) => {
              const mediaPanel = element.matches(panels);
              const centered = element.matches('.section-end, .bastian-thesis, .closing-message');
              const parts = element.querySelectorAll(
                ':scope > .eyebrow, :scope > h2, :scope > .lead',
              );
              const targets = parts.length
                ? Array.from(element.children).filter(
                    (child) =>
                      !child.matches('button,.button,.switches,.explain,.applications-showcase'),
                  )
                : [element];
              const timeline = gsap.timeline({
                scrollTrigger: entry(
                  element.matches('.bastian-thesis')
                    ? '.pillars'
                    : element.matches('#aplicativo .section-end')
                      ? '.tour'
                      : element,
                ),
              });
              targets.forEach((part, i) => {
                const title = part.matches('h2');
                timeline.from(
                  part,
                  {
                    opacity: 0,
                    x: centered ? 0 : mediaPanel ? 34 : -26,
                    y: centered ? 18 : 0,
                    duration: part.matches('.eyebrow') ? 0.4 : mediaPanel ? 0.9 : title ? 0.7 : 0.6,
                    ease: 'power3.out',
                  },
                  i * 0.1,
                );
                if (title) {
                  // Reveal the rendered lines without splitting or rewriting accessible text.
                  const height = parseFloat(getComputedStyle(part).lineHeight);
                  const count = Math.max(1, Math.round(part.clientHeight / height) || 1);
                  const mask = (progress: number) =>
                    'polygon(' +
                    Array.from({ length: count }, (_, line) => {
                      const top = (line * 100) / count;
                      const bottom =
                        top + (100 / count) * Math.min(1, Math.max(0, progress - line * 0.14));
                      return (
                        '-5% ' +
                        top +
                        '%,105% ' +
                        top +
                        '%,105% ' +
                        bottom +
                        '%,-5% ' +
                        bottom +
                        '%'
                      );
                    }).join(',') +
                    ')';
                  const state = { progress: 0 };
                  timeline.to(
                    state,
                    {
                      progress: 1 + (count - 1) * 0.14,
                      duration: 0.68,
                      ease: 'power2.out',
                      onUpdate: () => {
                        (part as HTMLElement).style.clipPath = mask(state.progress);
                      },
                      onComplete: () => {
                        (part as HTMLElement).style.clipPath = '';
                      },
                    },
                    i * 0.1,
                  );
                }
              });
            });
          gsap.from('.stat-number em', {
            scale: 0.5,
            opacity: 0,
            display: 'inline-block',
            stagger: 0.13,
            duration: 0.5,
            ease: 'back.out(1.5)',
            scrollTrigger: entry('.stats'),
          });
          const counts = gsap.utils.toArray<HTMLElement>('[data-count]');
          const format = new Intl.NumberFormat('pt-BR');
          const duration = 3;
          const progression = gsap.timeline({
            scrollTrigger: { trigger: '.stats', start: 'top 78%' },
            defaults: { ease: 'none' },
          });
          counts.forEach((element, index) => {
            const counter = { value: 0 };
            element.textContent = '0';
            const delay = index * 0.14;
            progression.to(
              counter,
              {
                value: Number(element.dataset.count),
                duration: duration - delay,
                ease: 'sine.inOut',
                onUpdate: () => {
                  element.textContent = format.format(Math.round(counter.value));
                },
              },
              delay,
            );
          });
          // Use the same clock for the photography, route drawing and point lights.
          progression
            .fromTo(
              '.city-lights',
              { filter: 'grayscale(1) brightness(0.55)' },
              { filter: 'grayscale(0) brightness(1.24)', duration, ease: 'sine.inOut' },
              0,
            )
            .fromTo(
              '.numbers-media path',
              { strokeDashoffset: 1 },
              {
                strokeDashoffset: 0,
                duration: 0.34,
                stagger: { amount: 2.32, ease: 'sine.inOut' },
              },
              0.12,
            )
            .fromTo(
              '.city-node',
              { opacity: 0, scale: 0.35, transformOrigin: 'center' },
              {
                opacity: 1,
                scale: 1,
                stagger: { amount: 2.55, ease: 'sine.inOut' },
                duration: 0.42,
                ease: 'power2.out',
              },
              0.03,
            )
            .fromTo(
              '.numbers-map-label',
              { opacity: 0, y: 6 },
              { opacity: 1, y: 0, duration: 0.46, stagger: 0.84 },
              0.64,
            );
          gsap.from('.stat', {
            autoAlpha: 0,
            y: 18,
            stagger: 0.12,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: entry('.stats'),
          });

          gsap.from('.faq-item > h3', {
            opacity: 0,
            x: -20,
            duration: 0.46,
            stagger: 0.08,
            scrollTrigger: entry('.faq-layout'),
          });
          gsap.from('.skyline .street-photo', {
            opacity: 0.12,
            scale: 1.12,
            duration: 1.45,
            ease: 'power2.out',
            scrollTrigger: entry('.skyline'),
          });
          gsap.from('.skyline .final-render', {
            opacity: 0,
            y: 36,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: entry('.skyline'),
          });
          gsap.from('.footer-brand,.footer-content nav > *, .footer-bottom', {
            opacity: 0,
            y: 10,
            stagger: 0.07,
            duration: 0.4,
            scrollTrigger: entry('.footer'),
          });
        });

        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener('load', refresh, { once: true });
        document.fonts?.ready.then(refresh);

        return () => {
          window.removeEventListener('load', refresh);
          context.revert();
          document
            .querySelectorAll<HTMLElement>('main h2')
            .forEach((el) => (el.style.clipPath = ''));
        };
      });

      media.add('(prefers-reduced-motion: reduce)', () => {
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((element) => {
          element.textContent = Number(element.dataset.count).toLocaleString('pt-BR');
        });
      });
    };

    // Measure the next section in layout coordinates, independent of the outgoing transform.
    const sections = Array.from(document.querySelectorAll<HTMLElement>('#conteudo > section'));
    const desktopStack = matchMedia(
      '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    let active = -1;
    const reset = (i: number) => {
      const section = sections[i];
      if (!section) return;
      section.style.removeProperty('--retreat');
      section.classList.remove('receding');
      sections[i + 1]?.classList.remove('covering');
      sections[i + 1]?.style.removeProperty('--cover');
    };
    const stack = () => {
      const height = window.innerHeight;
      const line = window.scrollY + height;
      const next = sections.findIndex(
        (s, i) => i > 0 && s.offsetTop > window.scrollY && s.offsetTop < line,
      );
      const index = next > 0 ? next - 1 : -1;
      const progress = index < 0 ? 0 : (line - sections[next].offsetTop) / height;
      if (index !== active) {
        reset(active);
        active = index;
        if (index >= 0) {
          sections[index].classList.add('receding');
          sections[next].classList.add('covering');
        }
      }
      if (index >= 0) {
        sections[index].style.setProperty('--retreat', String(progress));
        sections[next].style.setProperty('--cover', String(progress));
      }
    };
    const layout = new ResizeObserver(stack);
    const stopStack = () => {
      layout.disconnect();
      window.removeEventListener('scroll', stack);
      window.removeEventListener('resize', stack);
      reset(active);
      active = -1;
    };
    const configureStack = () => {
      stopStack();
      if (!desktopStack.matches) return;
      window.addEventListener('scroll', stack, { passive: true });
      window.addEventListener('resize', stack);
      sections.forEach((s) => layout.observe(s));
      stack();
    };
    desktopStack.addEventListener('change', configureStack);
    configureStack();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('in-view', entry.isIntersecting);
          if (
            entry.isIntersecting &&
            (!entry.target.matches('#aplicacoes') || entry.intersectionRatio >= 0.06)
          )
            entry.target.classList.add('entered');
        }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(
        'main section,.gate-photo,.stats,.explorer,.region-art,.skyline,.network-stage,.tour',
      )
      .forEach((el) => observer.observe(el));
    const signal = document.querySelector('.skyline-start');
    const arrival = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        entry.target.closest('.skyline')?.classList.add('transmitting');
        arrival.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    if (signal) arrival.observe(signal);
    const cards = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('entered');
          cards.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -84px', threshold: 0.1 },
    );
    document.querySelectorAll('.application-card').forEach((card) => cards.observe(card));
    const startMotion = () => {
      window.removeEventListener('scroll', startMotion);
      window.removeEventListener('pointerdown', startMotion);
      window.removeEventListener('keydown', startMotion);
      void initializeMotion();
    };

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (
      isMobile &&
      !window.scrollY &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      window.addEventListener('scroll', startMotion, { once: true, passive: true });
      window.addEventListener('pointerdown', startMotion, { once: true, passive: true });
      window.addEventListener('keydown', startMotion, { once: true });
    } else {
      void initializeMotion();
    }

    return () => {
      disposed = true;
      observer.disconnect();
      desktopStack.removeEventListener('change', configureStack);
      stopStack();
      arrival.disconnect();
      cards.disconnect();
      window.removeEventListener('scroll', startMotion);
      window.removeEventListener('pointerdown', startMotion);
      window.removeEventListener('keydown', startMotion);
      revertMotion?.();
    };
  }, []);

  return null;
}
