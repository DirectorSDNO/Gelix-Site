import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react';

const ROUTE_RADIUS = 28;
const PULSE_FRACTIONS = [1, 1, 0.62, 0.22];

const roundedOrthogonalRoute = (points, radius = ROUTE_RADIUS) => {
  let d = `M ${points[0][0]} ${points[0][1]}`;

  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];
    const incoming = [current[0] - previous[0], current[1] - previous[1]];
    const outgoing = [next[0] - current[0], next[1] - current[1]];
    const incomingLength = Math.hypot(...incoming);
    const outgoingLength = Math.hypot(...outgoing);
    const corner = Math.min(radius, incomingLength / 2, outgoingLength / 2);
    const entry = [current[0] - (incoming[0] / incomingLength) * corner, current[1] - (incoming[1] / incomingLength) * corner];
    const exit = [current[0] + (outgoing[0] / outgoingLength) * corner, current[1] + (outgoing[1] / outgoingLength) * corner];
    d += ` L ${entry[0]} ${entry[1]} Q ${current[0]} ${current[1]} ${exit[0]} ${exit[1]}`;
  }

  const last = points[points.length - 1];
  return `${d} L ${last[0]} ${last[1]}`;
};

const DESKTOP_ROUTES = [
  {
    id: 'nmos', label: 'NMOS', node: [-90, 300], labelPoint: [-90, 260],
    points: [[-90, 300], [850, 300], [850, 350], [925, 350]],
  },
  {
    id: 'ndi', label: 'NDI', node: [-40, 720], labelPoint: [-40, 765],
    points: [[-40, 720], [760, 720], [760, 680], [940, 680]],
  },
  {
    id: 'st2110', label: 'ST 2110', node: [1560, 250], labelPoint: [1560, 215],
    points: [[1560, 250], [1180, 250], [1180, 320], [1110, 320]],
  },
  {
    id: 'dante', label: 'DANTE', node: [1510, 745], labelPoint: [1510, 790],
    points: [[1510, 745], [1225, 745], [1225, 685], [1130, 685]],
  },
];

const MOBILE_ROUTES = [
  { id: 'mobile-nmos', signal: 'nmos', node: [100, 300], points: [[100, 300], [850, 300], [850, 350], [925, 350]] },
  { id: 'mobile-dante', signal: 'dante', node: [1430, 745], points: [[1430, 745], [1225, 745], [1225, 685], [1130, 685]] },
];

const NetworkRoute = ({ route, labelled, idPrefix, glowId }) => {
  const d = roundedOrthogonalRoute(route.points);
  const gradientId = `${idPrefix}-${route.id}-fade`;
  const end = route.points.at(-1);
  return (
    <g className="hero-network-route" data-route-id={route.signal || route.id}>
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={route.node[0]} y1={route.node[1]} x2={end[0]} y2={end[1]}>
          <stop offset="0" stopColor="#456172" stopOpacity="0.38" />
          <stop offset="0.58" stopColor="#6b9cb1" stopOpacity="0.5" />
          <stop offset="1" stopColor="#9bd7e8" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <path className="hero-network-base" d={d} stroke={`url(#${gradientId})`} />
      <g className="hero-network-pulse" opacity="0">
        <path className="hero-network-pulse-segment hero-pulse-glow" d={d} filter={`url(#${glowId})`} />
        <path className="hero-network-pulse-segment hero-pulse-tail" d={d} />
        <path className="hero-network-pulse-segment hero-pulse-mid" d={d} />
        <path className="hero-network-pulse-segment hero-pulse-core" d={d} />
      </g>
      <circle className="hero-network-terminal" cx={route.node[0]} cy={route.node[1]} r="7" />
      <circle className="hero-network-end" cx={end[0]} cy={end[1]} r="4.5" />
      {labelled && (
        <text className="hero-network-label" x={route.labelPoint[0]} y={route.labelPoint[1]} textAnchor="middle">
          {route.label}
        </text>
      )}
    </g>
  );
};

const HeroControlNetwork = forwardRef((_, ref) => {
  const svgRef = useRef(null);
  const routesRef = useRef([]);
  const dirtyRef = useRef(true);
  const updateRef = useRef(null);
  const statsRef = useRef(null);
  const id = useId().replace(/:/g, '');
  const glowId = `${id}-pulse-glow`;

  const measure = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const scale = svg.getBoundingClientRect().width / 1380 || 1;
    const tail = (window.innerWidth <= 768 ? 34 : 52) / scale;
    routesRef.current.forEach((route) => {
      route.length = route.base.getTotalLength();
      route.tail = tail;
      route.segments.forEach((segment, index) => {
        const length = tail * PULSE_FRACTIONS[index];
        segment.style.strokeDasharray = `${length} ${route.length + tail}`;
      });
    });
    dirtyRef.current = false;
  };

  useEffect(() => {
    const svg = svgRef.current;
    routesRef.current = [...svg.querySelectorAll('.hero-network-route')].map((group) => ({
      id: group.dataset.routeId,
      group,
      base: group.querySelector('.hero-network-base'),
      pulse: group.querySelector('.hero-network-pulse'),
      segments: [...group.querySelectorAll('.hero-network-pulse-segment')],
      terminal: group.querySelector('.hero-network-terminal'),
      end: group.querySelector('.hero-network-end'),
      label: group.querySelector('.hero-network-label'),
      length: 0,
      tail: 0,
    }));
    const handleResize = () => { dirtyRef.current = true; };
    window.addEventListener('resize', handleResize, { passive: true });
    measure();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  updateRef.current = (state) => {
    const svg = svgRef.current;
    if (!svg) return;
    if (dirtyRef.current) measure();
    svg.dataset.phase = state.phase;
    svg.dataset.route = state.routeId || '';

    routesRef.current.forEach((route) => {
      const active = route.id === state.routeId;
      const nodeStrength = active ? state.nodeStrength : 0;
      const arrivalStrength = active ? Math.max(state.signalStrength, state.travelProgress === 1 ? state.travelOpacity : 0) : 0;
      route.pulse.setAttribute('opacity', active ? state.travelOpacity : 0);
      route.group.dataset.active = active && state.phase !== 'idle' ? 'true' : 'false';
      route.terminal.style.stroke = nodeStrength > 0.01 ? `rgba(190,242,255,${0.62 + nodeStrength * 0.38})` : '';
      route.terminal.style.fill = nodeStrength > 0.01 ? `rgba(76,201,240,${nodeStrength * 0.34})` : '';
      route.terminal.style.strokeWidth = `${1 + nodeStrength * 0.8}`;
      route.end.style.fill = arrivalStrength > 0.01 ? `rgba(179,241,255,${0.48 + arrivalStrength * 0.52})` : '';
      route.end.style.r = `${4.5 + arrivalStrength * 1.5}`;
      if (route.label) {
        route.label.style.fill = nodeStrength > 0.01 ? '#d5f7ff' : '';
        route.label.style.opacity = `${0.78 + nodeStrength * 0.22}`;
      }
      route.segments.forEach((segment, index) => {
        const length = route.tail * PULSE_FRACTIONS[index];
        segment.style.strokeDashoffset = `${length - state.travelProgress * route.length}`;
      });
    });
  };

  statsRef.current = (stats) => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.dataset.fps = stats.fps ?? '';
    svg.dataset.drawCalls = stats.calls ?? '';
    svg.dataset.triangles = stats.triangles ?? '';
    svg.dataset.animated = String(Boolean(stats.animated));
  };

  useImperativeHandle(ref, () => ({
    update: (state) => updateRef.current?.(state),
    stats: (stats) => statsRef.current?.(stats),
    reset: () => updateRef.current?.({ phase: 'idle', routeId: null, nodeStrength: 0, travelProgress: 0, travelOpacity: 0, signalStrength: 0 }),
  }), []);

  return (
    <svg ref={svgRef} className="hero-control-network" viewBox="80 170 1380 560" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <g className="hero-network-desktop">
        {DESKTOP_ROUTES.map((route) => <NetworkRoute key={route.id} route={route} labelled idPrefix={id} glowId={glowId} />)}
      </g>
      <g className="hero-network-mobile">
        {MOBILE_ROUTES.map((route) => <NetworkRoute key={route.id} route={route} labelled={false} idPrefix={id} glowId={glowId} />)}
      </g>
    </svg>
  );
});

export default HeroControlNetwork;
