import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './app-tour.css';

const Phone = lazy(() => import('./DemoPhone'));

export function AppTour({ scene }: { scene: number | null }) {
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '950px 0px' },
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={stage} className="tour">
      <Suspense fallback={null}>{near && <Phone key={scene} scene={scene ?? 0} />}</Suspense>
    </div>
  );
}
