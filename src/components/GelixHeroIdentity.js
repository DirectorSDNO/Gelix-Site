import React, { lazy, Suspense, useCallback, useId, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import LogoMarkReference from '../assets/LogoMarkReference.webp';
import { WORDMARK_PATHS, WORDMARK_VIEW_BOX } from './gelixWordmarkPaths';
import HeroControlNetwork from './HeroControlNetwork';

const GelixMark3D = lazy(() => import('./GelixMark3D'));

const GelixHeroIdentity = () => {
  const reduceMotion = useReducedMotion();
  const id = useId().replace(/:/g, '');
  const metalId = `gelix-metal-${id}`;
  const glowId = `gelix-letter-glow-${id}`;
  const networkRef = useRef(null);
  const haloRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const handleChoreography = useCallback((state) => {
    networkRef.current?.update(state);
    if (haloRef.current) haloRef.current.style.opacity = `${0.65 + state.haloStrength * 0.35}`;
  }, []);
  const handleStats = useCallback((stats) => networkRef.current?.stats(stats), []);
  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current.x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
    pointerRef.current.y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));
  };
  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <motion.div
      className="hero-identity"
      initial={reduceMotion ? false : { opacity: 0, filter: 'blur(10px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: reduceMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <style>{`
        .hero-identity { position: relative; width: min(760px, 90vw); aspect-ratio: 1380 / 560; isolation: isolate; }
        .hero-identity-halo { position: absolute; z-index: 0; left: 71%; top: 50%; width: 38%; aspect-ratio: 1; opacity: .65; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle, rgba(31,147,221,.2), rgba(76,201,240,.06) 44%, transparent 70%); filter: blur(22px); pointer-events: none; }
        .hero-control-network { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
        .hero-network-base { stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linecap: round; stroke-linejoin: round; }
        .hero-network-pulse { pointer-events: none; }
        .hero-network-pulse-segment { fill: none; vector-effect: non-scaling-stroke; stroke-linecap: round; stroke-linejoin: round; }
        .hero-pulse-glow { stroke: #48c9fa; stroke-width: 7; opacity: .3; }
        .hero-pulse-tail { stroke: #58c6f4; stroke-width: 2.6; opacity: .2; }
        .hero-pulse-mid { stroke: #83def8; stroke-width: 2.1; opacity: .5; }
        .hero-pulse-core { stroke: #dcfaff; stroke-width: 1.8; opacity: .98; }
        .hero-network-terminal { fill: #10161c; stroke: rgba(117,181,207,.62); stroke-width: 1; vector-effect: non-scaling-stroke; }
        .hero-network-end { fill: rgba(99,188,221,.48); }
        .hero-network-label { fill: #91adba; font: 600 22px/1 'Inter', sans-serif; letter-spacing: 2px; }
        .hero-network-mobile { display: none; }
        .hero-wordmark { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 8px 20px rgba(0,0,0,.3)); }
        .hero-mark-3d { position: absolute; z-index: 3; left: 62.5%; top: -3%; width: 17%; height: 106%; }
        .hero-mark-loading { position: absolute; inset: 0; display: grid; place-items: center; }
        .hero-mark-loading img { width: 100%; height: 100%; object-fit: fill; opacity: .88; filter: drop-shadow(0 0 18px rgba(76,201,240,.14)); }
        @media (max-width: 768px) {
          .hero-identity { width: min(100%, 620px); }
          .hero-mark-3d { top: -5%; height: 110%; }
          .hero-identity-halo { width: 44%; filter: blur(15px); }
          .hero-network-desktop { display: none; }
          .hero-network-mobile { display: inline; }
          .hero-pulse-glow { stroke-width: 5; }
          .hero-pulse-tail { stroke-width: 2.2; }
          .hero-pulse-mid { stroke-width: 1.9; }
          .hero-pulse-core { stroke-width: 1.6; }
        }
        @media (max-width: 480px) {
          .hero-wordmark { filter: drop-shadow(0 5px 12px rgba(0,0,0,.3)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-identity { filter: none !important; }
          .hero-network-pulse { display: none; }
          .hero-identity-halo { opacity: .65 !important; }
        }
      `}</style>

      <div ref={haloRef} className="hero-identity-halo" aria-hidden="true" />
      <HeroControlNetwork ref={networkRef} />

      <svg className="hero-wordmark" viewBox={WORDMARK_VIEW_BOX} role="img" aria-label="GELIX">
        <defs>
          <linearGradient id={metalId} x1="0%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#f4fbff" />
            <stop offset="24%" stopColor="#dcebf2" />
            <stop offset="48%" stopColor="#91a9b8" />
            <stop offset="67%" stopColor="#e7f3f8" />
            <stop offset="100%" stopColor="#718a9c" />
          </linearGradient>
          <filter id={glowId} x="-20%" y="-30%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        <g fill="none" stroke="#58dffc" strokeWidth="4" opacity="0.09" filter={`url(#${glowId})`} aria-hidden="true">
          {WORDMARK_PATHS.map((letter) => <path key={letter.id} d={letter.d} />)}
        </g>

        <g fillRule="evenodd" strokeLinejoin="round">
          {WORDMARK_PATHS.map((letter, index) => (
            <motion.path
              key={letter.id}
              d={letter.d}
              fill={`url(#${metalId})`}
              stroke="#c8e8f2"
              strokeWidth="2"
              initial={reduceMotion ? false : { pathLength: 0, fillOpacity: 0, strokeOpacity: 0.75 }}
              animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0.28 }}
              transition={reduceMotion ? { duration: 0 } : {
                pathLength: { duration: 0.85, delay: 0.05 + index * 0.06, ease: [0.65, 0, 0.35, 1] },
                fillOpacity: { duration: 0.55, delay: 0.35 + index * 0.05, ease: 'easeOut' },
                strokeOpacity: { duration: 0.9, delay: 0.05 + index * 0.06 },
              }}
            />
          ))}
        </g>
      </svg>

      <motion.div
        className="hero-mark-3d"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.12, ease: 'easeOut' }}
      >
        <Suspense fallback={(
          <div className="hero-mark-loading">
            <img src={LogoMarkReference} alt="Знак Gelix" />
          </div>
        )}>
          <GelixMark3D
            mode="aura"
            view="hero"
            light={0.86}
            pointerRef={pointerRef}
            onChoreography={handleChoreography}
            onStats={handleStats}
          />
        </Suspense>
      </motion.div>
    </motion.div>
  );
};

export default GelixHeroIdentity;
