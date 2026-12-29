import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { COLORS } from '../theme/colors';

import LogoImg from '../assets/Logo.png';
import GelixHeroIdentity from '../components/GelixHeroIdentity';

// Импорт изображений команды — отключён вместе с разделом «Команда» (OpSec):
// неиспользуемые импорты дают предупреждения ESLint, а Webpack всё равно публикует файлы в build/static/media.
// import MaximImg from '../assets/Maxim.PNG';
// import ArtemImg from '../assets/Artem.PNG';
// import TolikImg from '../assets/Tolik.PNG';

// Дорогой reveal-эффект с размытием
const premiumReveal = {
  hidden: { opacity: 0, filter: 'blur(12px)', y: 40 },
  visible: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const PromoFolderIcon = ({ color, size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
       style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}>
    <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
  </svg>
);

const PromoContainerIcon = ({ color, size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
       style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}>
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

const FeatureIcon = ({ type, color = COLORS.tx, size = 24 }) => {
  const paths = {
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v3" /></>,
    tally: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" fill={color} stroke="none" /><path d="M12 2v2M22 12h-2M12 22v-2M2 12h2" /></>,
    monitor: <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /><path d="m10 8 5 3-5 3Z" /></>,
    panel: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 9v12" /><path d="M6 6h.01M12 6h.01M15 6h.01" /></>,
    automation: <><path d="M4 7h10M14 4l3 3-3 3" /><path d="M20 17H10M10 14l-3 3 3 3" /><circle cx="5" cy="17" r="1" /><circle cx="19" cy="7" r="1" /></>,
    audit: <><path d="M6 3h12v18H6z" /><path d="M9 8h6M9 12h6M9 16h4" /><path d="m15 18 1.5 1.5L20 16" /></>,
    license: <><path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7Z" /><path d="m9 12 2 2 4-5" /></>,
    realtime: <><path d="M3 12h4l2-7 4 14 2-7h6" /></>,
    matrix: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18M15 3v18" /></>,
    core: <><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" /><circle cx="12" cy="12" r="2" /></>,
    security: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z" /><path d="M9 11V9a3 3 0 0 1 6 0v2M8 11h8v6H8z" /></>,
    backup: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /><path d="m15 18 2 2 4-4" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[type] || paths.realtime}
    </svg>
  );
};

const CardHeading = ({ icon, title, eyebrow, color = COLORS.tx, badge }) => (
  <div className="card-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '18px' }}>
    <div className="card-heading-main" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
      <span className="feature-icon" style={{ color, borderColor: `${color}35`, backgroundColor: `${color}0D` }}>
        <FeatureIcon type={icon} color={color} />
      </span>
      <div>
        {eyebrow && <span className="card-eyebrow" style={{ color }}>{eyebrow}</span>}
        <h3 style={{ fontSize: '20px', color: '#f4f4f5', margin: 0, fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1.3 }}>{title}</h3>
      </div>
    </div>
    {badge && <span className="card-badge" style={{ color, borderColor: `${color}45`, backgroundColor: `${color}0A` }}>{badge}</span>}
  </div>
);

const SectionHeading = ({ eyebrow, title, description, color = COLORS.tx, align = 'left' }) => (
  <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={premiumReveal} className={`section-heading section-heading-${align}`}>
    <span className="section-eyebrow" style={{ color }}>{eyebrow}</span>
    <h2 className="section-title">{title}</h2>
    {description && <p className="section-description">{description}</p>}
  </motion.div>
);

// --- SVG ВИЗУАЛИЗАЦИЯ УСТРОЙСТВА LES KR-118RGE ---
const LesDeviceGraphic = () => (
  <div style={{ width: '100%', marginBottom: '25px', display: 'flex', justifyContent: 'center' }}>
    <svg viewBox="0 0 800 280" style={{ width: '100%', maxWidth: '750px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.4))' }}>
      <defs>
        <linearGradient id="metal" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8f9fa" />
          <stop offset="15%" stopColor="#e9ecef" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="85%" stopColor="#dee2e6" />
          <stop offset="100%" stopColor="#ced4da" />
        </linearGradient>
        <linearGradient id="darkMetal" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#adb5bd" />
          <stop offset="100%" stopColor="#6c757d" />
        </linearGradient>
        <linearGradient id="blackPlastic" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#343a40" />
          <stop offset="100%" stopColor="#212529" />
        </linearGradient>
        <filter id="ledGlow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <style>
          {`
            @keyframes pulse { 0% { opacity: 0.7; } 50% { opacity: 1; } 100% { opacity: 0.7; } }
            @keyframes blink { 0%, 100% { opacity: 0.2; } 50% { opacity: 1; } 70% { opacity: 0.2; } 80% { opacity: 1; } }
            .led-power { animation: pulse 2s infinite; }
            .led-eth { animation: blink 1.5s infinite; }
          `}
        </style>
      </defs>

      {/* ФРОНТАЛЬНАЯ ПАНЕЛЬ */}
      <g transform="translate(0, 0)">
        <rect x="0" y="0" width="800" height="110" rx="3" fill="url(#metal)" stroke="#adb5bd" strokeWidth="1" />
        <rect x="0" y="0" width="800" height="4" fill="#ffffff" opacity="0.6" />
        <rect x="0" y="108" width="800" height="2" fill="#6c757d" opacity="0.5" />
        <rect x="0" y="0" width="10" height="110" fill="url(#darkMetal)" />
        <rect x="790" y="0" width="10" height="110" fill="url(#darkMetal)" />
        <circle cx="5" cy="15" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="5" cy="95" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="795" cy="15" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="795" cy="95" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />

        <g transform="translate(60, 50)">
          <text x="0" y="0" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="42" letterSpacing="-2" fill="#343a40">les</text>
          <text x="75" y="-20" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#343a40">®</text>
          <rect x="-2" y="-35" width="85" height="2" fill="url(#metal)" />
          <rect x="-2" y="-29" width="85" height="2" fill="url(#metal)" />
          <rect x="-2" y="-23" width="85" height="2" fill="url(#metal)" />
          <rect x="-2" y="-17" width="85" height="2" fill="url(#metal)" />
          <rect x="-2" y="-11" width="85" height="2" fill="url(#metal)" />
          <rect x="-2" y="-5" width="85" height="2" fill="url(#metal)" />
          <text x="0" y="20" fontFamily="sans-serif" fontWeight="900" fontSize="14" letterSpacing="0.5" fill="#212529">KR-118RGE</text>
        </g>

        <circle cx="280" cy="70" r="5" fill="#2ecc71" filter="url(#ledGlow)" className="led-power" />
        <rect x="235" y="82" width="510" height="12" rx="6" fill="#111" />
        <text x="250" y="91" fontFamily="sans-serif" fontWeight="bold" fontSize="9" fill="#f8f9fa">POWER</text>
      </g>

      {/* ЗАДНЯЯ ПАНЕЛЬ */}
      <g transform="translate(0, 150)">
        <rect x="0" y="0" width="800" height="110" rx="3" fill="url(#metal)" stroke="#adb5bd" strokeWidth="1" />
        <rect x="0" y="0" width="800" height="4" fill="#ffffff" opacity="0.6" />
        <rect x="0" y="108" width="800" height="2" fill="#6c757d" opacity="0.5" />
        <rect x="0" y="0" width="10" height="110" fill="url(#darkMetal)" />
        <rect x="790" y="0" width="10" height="110" fill="url(#darkMetal)" />
        <circle cx="5" cy="15" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="5" cy="95" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="795" cy="15" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />
        <circle cx="795" cy="95" r="2.5" fill="#e9ecef" stroke="#495057" strokeWidth="0.5" />

        <g transform="translate(30, 10)">
          <rect x="0" y="0" width="120" height="90" rx="6" fill="none" stroke="#343a40" strokeWidth="1.5" />
          <rect x="0" y="0" width="120" height="16" rx="3" fill="#343a40" />
          <text x="60" y="11" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#fff" textAnchor="middle">GPI OUT 9-12 REL</text>
          <g transform="translate(25, 20)">
            <path d="M 0,0 L 70,0 L 65,22 L 5,22 Z" fill="url(#darkMetal)" stroke="#343a40" strokeWidth="1" />
            <path d="M 12,4 L 58,4 L 54,16 L 16,16 Z" fill="#212529" />
            <circle cx="18" cy="8" r="1.5" fill="#f1c40f"/><circle cx="26" cy="8" r="1.5" fill="#f1c40f"/><circle cx="34" cy="8" r="1.5" fill="#f1c40f"/><circle cx="42" cy="8" r="1.5" fill="#f1c40f"/><circle cx="50" cy="8" r="1.5" fill="#f1c40f"/>
            <circle cx="22" cy="13" r="1.5" fill="#f1c40f"/><circle cx="30" cy="13" r="1.5" fill="#f1c40f"/><circle cx="38" cy="13" r="1.5" fill="#f1c40f"/><circle cx="46" cy="13" r="1.5" fill="#f1c40f"/>
            <circle cx="-5" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
            <circle cx="75" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
          </g>
          <rect x="0" y="74" width="120" height="16" rx="3" fill="#343a40" />
          <text x="60" y="85" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#fff" textAnchor="middle">GPI OUT 1-8</text>
          <g transform="translate(25, 48)">
            <path d="M 0,0 L 70,0 L 65,22 L 5,22 Z" fill="url(#darkMetal)" stroke="#343a40" strokeWidth="1" />
            <path d="M 12,4 L 58,4 L 54,16 L 16,16 Z" fill="#212529" />
            <circle cx="18" cy="8" r="1.5" fill="#f1c40f"/><circle cx="26" cy="8" r="1.5" fill="#f1c40f"/><circle cx="34" cy="8" r="1.5" fill="#f1c40f"/><circle cx="42" cy="8" r="1.5" fill="#f1c40f"/><circle cx="50" cy="8" r="1.5" fill="#f1c40f"/>
            <circle cx="22" cy="13" r="1.5" fill="#f1c40f"/><circle cx="30" cy="13" r="1.5" fill="#f1c40f"/><circle cx="38" cy="13" r="1.5" fill="#f1c40f"/><circle cx="46" cy="13" r="1.5" fill="#f1c40f"/>
            <circle cx="-5" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
            <circle cx="75" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
          </g>
        </g>

        <g transform="translate(160, 10)">
          <rect x="0" y="0" width="100" height="42" rx="6" fill="none" stroke="#343a40" strokeWidth="1.5" />
          <rect x="0" y="0" width="100" height="16" rx="3" fill="#343a40" />
          <text x="50" y="11" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#fff" textAnchor="middle">GPI IN 1-8</text>
          <g transform="translate(15, 20)">
            <path d="M 0,0 L 70,0 L 65,22 L 5,22 Z" fill="url(#darkMetal)" stroke="#343a40" strokeWidth="1" />
            <path d="M 12,4 L 58,4 L 54,16 L 16,16 Z" fill="#212529" />
            <circle cx="18" cy="8" r="1.5" fill="#f1c40f"/><circle cx="26" cy="8" r="1.5" fill="#f1c40f"/><circle cx="34" cy="8" r="1.5" fill="#f1c40f"/><circle cx="42" cy="8" r="1.5" fill="#f1c40f"/><circle cx="50" cy="8" r="1.5" fill="#f1c40f"/>
            <circle cx="22" cy="13" r="1.5" fill="#f1c40f"/><circle cx="30" cy="13" r="1.5" fill="#f1c40f"/><circle cx="38" cy="13" r="1.5" fill="#f1c40f"/><circle cx="46" cy="13" r="1.5" fill="#f1c40f"/>
            <circle cx="-5" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
            <circle cx="75" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
          </g>
          <g transform="translate(15, 60)">
            <path d="M 0,0 L 70,0 L 65,22 L 5,22 Z" fill="url(#darkMetal)" stroke="#343a40" strokeWidth="1" />
            <path d="M 12,4 L 58,4 L 54,16 L 16,16 Z" fill="#212529" />
            <circle cx="18" cy="8" r="1.5" fill="#f1c40f"/><circle cx="26" cy="8" r="1.5" fill="#f1c40f"/><circle cx="34" cy="8" r="1.5" fill="#f1c40f"/><circle cx="42" cy="8" r="1.5" fill="#f1c40f"/><circle cx="50" cy="8" r="1.5" fill="#f1c40f"/>
            <circle cx="22" cy="13" r="1.5" fill="#f1c40f"/><circle cx="30" cy="13" r="1.5" fill="#f1c40f"/><circle cx="38" cy="13" r="1.5" fill="#f1c40f"/><circle cx="46" cy="13" r="1.5" fill="#f1c40f"/>
            <circle cx="-5" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
            <circle cx="75" cy="11" r="3" fill="url(#metal)" stroke="#495057" strokeWidth="1"/>
          </g>
        </g>

        <g transform="translate(430, 10)">
          <rect x="0" y="0" width="70" height="90" rx="6" fill="none" stroke="#343a40" strokeWidth="1.5" />
          <text x="35" y="14" fontFamily="sans-serif" fontWeight="900" fontSize="11" fill="#343a40" textAnchor="middle">ETHERNET</text>
          <g transform="translate(15, 20)" stroke="#343a40" strokeWidth="1.5" fill="none">
            <rect x="15" y="0" width="10" height="8" />
            <line x1="20" y1="8" x2="20" y2="12" />
            <line x1="5" y1="12" x2="35" y2="12" />
            <line x1="5" y1="12" x2="5" y2="16" />
            <line x1="20" y1="12" x2="20" y2="16" />
            <line x1="35" y1="12" x2="35" y2="16" />
            <rect x="0" y="16" width="10" height="8" />
            <rect x="15" y="16" width="10" height="8" />
            <rect x="30" y="16" width="10" height="8" />
          </g>
          <g transform="translate(15, 55)">
            <rect x="0" y="0" width="40" height="25" fill="url(#darkMetal)" rx="2" />
            <path d="M 5,5 L 35,5 L 35,20 L 25,20 L 25,25 L 15,25 L 15,20 L 5,20 Z" fill="#111" />
            <rect x="10" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="13" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="16" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="19" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="22" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="25" y="5" width="1.5" height="6" fill="#f1c40f"/><rect x="28" y="5" width="1.5" height="6" fill="#f1c40f"/>
            <circle cx="8" cy="2" r="1.5" fill="#2ecc71" className="led-eth" filter="url(#ledGlow)"/>
            <circle cx="32" cy="2" r="1.5" fill="#f1c40f" />
          </g>
        </g>

        <g transform="translate(510, 10)">
          <rect x="0" y="0" width="30" height="90" rx="6" fill="none" stroke="#343a40" strokeWidth="1.5" />
          <text x="15" y="14" fontFamily="sans-serif" fontWeight="900" fontSize="11" fill="#343a40" textAnchor="middle">UPD</text>
          <circle cx="15" cy="70" r="4.5" fill="#212529" stroke="#111" strokeWidth="1" />
        </g>

        <g transform="translate(555, 15)">
          <rect x="0" y="0" width="190" height="80" fill="url(#blackPlastic)" rx="4" stroke="#495057" strokeWidth="1" />
          <g transform="translate(15, 10)">
            <rect x="0" y="0" width="40" height="60" fill="#111" rx="2" />
            <rect x="5" y="5" width="30" height="50" fill="#e74c3c" rx="3" />
            <line x1="20" y1="12" x2="20" y2="25" stroke="#fff" strokeWidth="3" />
            <circle cx="20" cy="42" r="6" fill="none" stroke="#fff" strokeWidth="2" />
          </g>
          <g transform="translate(65, 15)">
            <rect x="0" y="0" width="35" height="50" fill="#111" />
            <rect x="10" y="5" width="15" height="40" fill="#212529" stroke="#343a40" strokeWidth="1" />
            <path d="M 10,25 L 25,25" stroke="#495057" strokeWidth="1" strokeDasharray="2,2" />
          </g>
          <g transform="translate(110, 15)">
            <rect x="0" y="0" width="70" height="50" fill="#111" />
            <path d="M 5,5 L 65,5 L 65,35 L 55,45 L 15,45 L 5,35 Z" fill="#212529" stroke="#000" strokeWidth="2" />
            <rect x="15" y="15" width="8" height="3" fill="#e9ecef" />
            <rect x="47" y="15" width="8" height="3" fill="#e9ecef" />
            <rect x="31" y="32" width="8" height="3" fill="#e9ecef" />
          </g>
          <text x="210" y="45" transform="rotate(-90 210 45)" fontFamily="sans-serif" fontWeight="bold" fontSize="10" fill="#343a40">110-230VAC</text>
        </g>
      </g>
    </svg>
  </div>
);

const PremiumBentoCard = ({ children, gridColumn = 'auto', style = {}, className = '' }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={premiumReveal}
      whileHover={{ y: -10, scale: 1.015 }}
      style={{
        gridColumn: gridColumn,
        position: 'relative',
        borderRadius: '12px',
        padding: '1px',
        background: 'linear-gradient(130deg, rgba(76,201,240,0.25), rgba(168,85,247,0.15), transparent 60%)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.2)',
        overflow: 'hidden',
        transition: 'box-shadow 0.3s ease',
        ...style
      }}
      className={`bento-card-wrapper ${className}`}
    >
      <div className="bento-card-inner" style={{
        backgroundColor: 'rgba(22, 22, 26, 0.78)',
        backdropFilter: 'blur(20px)',
        borderRadius: '11px',
        padding: '32px',
        height: '100%',
        boxSizing: 'border-box',
        position: 'relative',
        zIndex: 2,
      }}>
        {children}
      </div>
    </motion.div>
  );
};

const Home = () => {
  const glowRef = useRef(null);
  const navigate = useNavigate();

  const scrollToSection = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  useEffect(() => {
    document.title = 'Gelix Orchestrator — единый центр управления медиасетью';
    let frame = null;
    let point = { x: -1000, y: -1000 };
    const handleMouseMove = (event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      point = { x: event.clientX, y: event.clientY };
      if (frame === null) {
        frame = window.requestAnimationFrame(() => {
          if (glowRef.current) {
            glowRef.current.style.transform = `translate3d(${point.x - 300}px, ${point.y - 300}px, 0)`;
          }
          frame = null;
        });
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div style={{
      backgroundColor: COLORS.background,
      minHeight: '100dvh',
      color: COLORS.textMain,
      overflowX: 'hidden',
      fontFamily: "'Inter', sans-serif"
    }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800&display=swap');
          .noise-layer { position: fixed; inset: 0; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E"); opacity: 0.025; pointer-events: none; z-index: 90; }
          @keyframes pulseGlow { 0% { opacity: 0.8; box-shadow: 0 0 12px rgba(76,201,240,0.2); } 50% { opacity: 1; box-shadow: 0 0 24px rgba(76,201,240,0.5), 0 0 4px rgba(76,201,240,0.3); } 100% { opacity: 0.8; box-shadow: 0 0 12px rgba(76,201,240,0.2); } }
          @keyframes monitorPulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
          .bento-card-wrapper:hover { box-shadow: 0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(76,201,240,0.18); }
          .feature-icon { width: 42px; height: 42px; flex: 0 0 42px; display: grid; place-items: center; border: 1px solid; border-radius: 10px; box-shadow: inset 0 1px 0 rgba(255,255,255,.05); }
          .card-eyebrow { display: block; margin-bottom: 5px; font-size: 9px; font-weight: 700; letter-spacing: 1.2px; line-height: 1.4; }
          .card-badge { flex: 0 0 auto; border: 1px solid; border-radius: 5px; padding: 5px 8px; font: 700 10px/1.2 'Inter', sans-serif; letter-spacing: .8px; text-transform: uppercase; white-space: nowrap; }
          #hardware { flex-wrap: wrap; gap: 16px; }
          .section-heading { max-width: 780px; margin: 0 0 52px; }
          .section-heading-center { margin-left: auto; margin-right: auto; text-align: center; }
          .section-eyebrow { display: block; margin-bottom: 12px; font-size: 11px; font-weight: 700; letter-spacing: 2px; }
          .section-title { margin: 0; color: #f4f4f5; font-size: 38px; font-weight: 250; line-height: 1.15; letter-spacing: -.035em; }
          .section-description { max-width: 720px; margin: 16px 0 0; color: #a1a1aa; font-size: 16px; font-weight: 300; line-height: 1.7; }
          .section-heading-center .section-description { margin-left: auto; margin-right: auto; }
          .premium-nav a { min-height: 40px; display: inline-flex; align-items: center; border-radius: 6px; }
          .premium-nav a:hover { color: #4cc9f0 !important; }
          .premium-nav a:focus-visible, .premium-brand:focus-visible, .hero-cta:focus-visible { outline: 2px solid #91e5fa; outline-offset: 4px; }
          .hero-cta-primary:hover { box-shadow: 0 10px 28px rgba(36,145,180,.22) !important; }
          .hero-cta-secondary:hover { border-color: rgba(143,213,235,.34) !important; }
          .hero-capabilities { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; max-width: 850px; margin: 32px auto 0; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.08); }
          .hero-capability { padding: 0 18px; color: #a1a1aa; font: 600 11px/1.5 'Inter', sans-serif; letter-spacing: .7px; text-transform: uppercase; }
          .hero-capability + .hero-capability { border-left: 1px solid rgba(255,255,255,.08); }
          .monitor-shell { overflow: hidden; margin: 4px 0 20px; border: 1px solid rgba(76,201,240,.2); border-radius: 10px; background: #0b0d12; }
          .monitor-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,.07); color: #a1a1aa; font: 600 10px/1.4 monospace; letter-spacing: .8px; }
          .monitor-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background: rgba(255,255,255,.06); }
          .monitor-cell { position: relative; min-height: 88px; padding: 12px; display: flex; align-items: flex-end; background: radial-gradient(circle at 70% 25%, rgba(76,201,240,.13), transparent 48%), linear-gradient(145deg, #151a24, #0b0d12); color: #d4d4d8; font: 600 10px/1.4 monospace; }
          .monitor-cell::before { content: ''; position: absolute; top: 12px; left: 12px; width: 6px; height: 6px; border-radius: 50%; background: #28f755; box-shadow: 0 0 10px rgba(40,247,85,.6); animation: monitorPulse 2.8s ease-in-out infinite; }
          .automation-scenarios { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 24px; border-top: 1px solid rgba(255,255,255,.08); }
          .automation-scenario { padding: 22px 24px 0 0; }
          .automation-scenario + .automation-scenario { padding-left: 24px; border-left: 1px solid rgba(255,255,255,.08); }
          @media (max-width: 1024px) { .features-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } .features-grid > .bento-card-wrapper { grid-column: span 1 !important; } .section-title { font-size: 34px; } }
          @media (max-width: 768px) {
            .premium-header { width: calc(100% - 24px) !important; top: 10px !important; padding: 8px 14px !important; flex-direction: column !important; gap: 2px !important; border-radius: 10px !important; }
            .premium-brand { min-height: 32px; }
            .premium-nav { width: 100%; gap: 18px !important; flex-wrap: nowrap !important; justify-content: flex-start !important; overflow-x: auto; scrollbar-width: none; }
            .premium-nav::-webkit-scrollbar { display: none; }
            .premium-nav a { min-height: 42px; flex: 0 0 auto; }
            .hero-section { min-height: 100dvh !important; padding: 124px 20px 56px !important; }
            .hero-identity-wrap { margin-bottom: 18px !important; }
            .hero-title { font-size: 32px !important; line-height: 1.16 !important; }
            .hero-title-break { display: none; }
            .hero-desc { font-size: 16px !important; }
            .hero-traffic-note { margin-bottom: 22px !important; }
            .cursor-glow { display: none; }
            .hero-capabilities { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 18px; margin-top: 34px; }
            .hero-capability { padding: 0 10px; font-size: 10px; }
            .features-grid { grid-template-columns: minmax(0, 1fr) !important; }
            .features-grid > .bento-card-wrapper { grid-column: span 1 !important; }
            .rules-grid, .automation-scenarios { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; }
            .automation-scenario, .automation-scenario + .automation-scenario { padding: 18px 0 0; border-left: none; }
            .automation-scenario + .automation-scenario { border-top: 1px solid rgba(255,255,255,.06); }
            .latency-value { font-size: 32px !important; }
            .section-padding { padding: 68px 20px !important; }
            .section-heading { margin-bottom: 36px; }
            .section-title { font-size: 30px !important; }
            .section-description { font-size: 15px; }
            .bento-card-inner { padding: 28px 24px !important; }
            .card-heading { flex-direction: column; gap: 14px !important; }
            .card-heading-main { width: 100%; }
            .card-badge { margin-left: 54px; white-space: normal; }
            .monitor-toolbar { flex-wrap: wrap; }
            .card-artem { order: 1 !important; } .card-maxim { order: 2 !important; } .card-tolik { order: 3 !important; }
          }
          @media (min-width: 769px) and (max-height: 780px) {
            .hero-section { padding: 92px 32px 40px !important; }
            .hero-section .hero-identity { width: min(640px, 86vw); }
            .hero-identity-wrap { margin-bottom: 18px !important; }
            .hero-category { margin-bottom: 12px !important; }
            .hero-title { font-size: 42px !important; margin-bottom: 16px !important; }
            .hero-traffic-note { margin-bottom: 20px !important; }
            .hero-capabilities { margin-top: 26px; }
          }
          @media (max-width: 480px) { .header-subtitle-text { display: none !important; } .premium-nav { font-size: 11px !important; } .hero-title { font-size: 30px !important; } .monitor-cell { min-height: 78px; } }
        `}
      </style>

      <div className="noise-layer" />
      <div ref={glowRef} className="cursor-glow" style={{
        position: 'fixed', top: 0, left: 0, width: 'min(600px, 100vw)', height: 'min(600px, 100vw)', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(76,201,240,0.06), transparent 65%)',
        transform: 'translate3d(-1000px, -1000px, 0)',
        pointerEvents: 'none', zIndex: 1, willChange: 'transform'
      }} />

      <header className="premium-header" style={{ 
        position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
        width: 'calc(100% - 80px)', maxWidth: '1200px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
        backdropFilter: 'blur(30px)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 10px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
        zIndex: 1000, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 30px', transition: 'all 0.3s ease'
      }}>
        <a href="#top" onClick={(event) => scrollToSection(event, 'top')} className="premium-brand" aria-label="Gelix — к началу страницы" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#f4f4f5', textDecoration: 'none', fontWeight: '700', fontSize: '16px', letterSpacing: '1.5px' }}>
          <img src={LogoImg} alt="" style={{ height: '24px', width: 'auto' }} />
          <span>GELIX <span className="header-subtitle-text" style={{ color: '#71717a', fontWeight: '300', fontSize: '11px' }}>{'// SYSTEM ORCHESTRATOR'}</span></span>
        </a>
        <nav className="premium-nav" aria-label="Основная навигация" style={{ display: 'flex', gap: '26px', fontSize: '12px', fontWeight: '600', letterSpacing: '0.5px' }}>
          <a href="#protocols" onClick={(event) => scrollToSection(event, 'protocols')} style={{ color: COLORS.textLight, textDecoration: 'none', transition: 'color 0.2s' }}>Протоколы</a>
          <a href="#operations" onClick={(event) => scrollToSection(event, 'operations')} style={{ color: COLORS.textLight, textDecoration: 'none', transition: 'color 0.2s' }}>Операции</a>
          <a href="#monitoring" onClick={(event) => scrollToSection(event, 'monitoring')} style={{ color: COLORS.textLight, textDecoration: 'none', transition: 'color 0.2s' }}>Мониторинг</a>
          <a href="#inventory" onClick={(event) => scrollToSection(event, 'inventory')} style={{ color: COLORS.textLight, textDecoration: 'none', transition: 'color 0.2s' }}>Инвентарь</a>
          <a href="#features" onClick={(event) => scrollToSection(event, 'features')} style={{ color: COLORS.textLight, textDecoration: 'none', transition: 'color 0.2s' }}>Ядро</a>
        </nav>
      </header>

      <section id="top" className="hero-section" style={{
        position: 'relative', display: 'flex', flexDirection: 'column',
        alignItems: 'center', textAlign: 'center', minHeight: '100dvh', justifyContent: 'flex-start',
        padding: '100px 32px 48px', overflow: 'hidden',
        background: 'radial-gradient(ellipse 68% 42% at 50% 25%, rgba(53,139,182,.105), transparent 72%), linear-gradient(180deg, #0b0c0f 0%, #0d0f13 48%, #101116 82%, #121217 100%)'
      }}>
        <div className="hero-identity-wrap" style={{
          position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center',
          width: '100%', marginBottom: '24px', zIndex: 3
        }}>
          <GelixHeroIdentity />
        </div>

        <motion.div initial={false} animate="visible" variants={staggerContainer} className="hero-copy" style={{ zIndex: 4, position: 'relative', width: '100%' }}>
          <motion.div variants={premiumReveal} className="hero-category" style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', marginBottom: '14px', padding: '7px 12px', border: '1px solid rgba(76,201,240,.18)', borderRadius: '999px', background: 'rgba(76,201,240,.035)', color: '#83c9df', fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: COLORS.tx }} />
            BROADCAST CONTROL PLANE
          </motion.div>
          <motion.h1 className="hero-title" variants={premiumReveal} style={{ fontSize: '44px', fontWeight: 350, margin: '0 0 18px', letterSpacing: '-0.035em', lineHeight: '1.15', color: '#edf1f4' }}>
            Центральное ядро коммутации<span style={{ display: 'block', fontWeight: 650, color: '#f4f6f8' }}>и программного контроля</span>
          </motion.h1>

          <motion.p className="hero-desc" variants={premiumReveal} style={{ fontSize: '16px', color: '#b9bec5', maxWidth: '680px', margin: '0 auto 14px', lineHeight: '1.65', fontWeight: 300 }}>
            Обнаружение, маршрутизация, автоматизация и визуальный контроль в гетерогенных IP-сетях вещания — через единый операторский интерфейс.
          </motion.p>
          <motion.p className="hero-traffic-note" variants={premiumReveal} style={{ maxWidth: '620px', margin: '0 auto 26px', color: '#9299a3', fontSize: '13px', lineHeight: 1.6 }}>
            Gelix управляет устройствами и маршрутами. Медиатрафик не проходит через сервер оркестратора.
          </motion.p>

          <motion.div variants={premiumReveal} className="hero-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.a
              className="hero-cta hero-cta-primary"
              href="#operations"
              onClick={(event) => scrollToSection(event, 'operations')}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', minHeight: '50px',
                background: 'linear-gradient(135deg, #48b8dc, #65cbe9)', color: '#071015', border: '1px solid rgba(164,230,250,.32)', padding: '0 28px',
                borderRadius: '8px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', textDecoration: 'none', letterSpacing: '0.2px',
                boxShadow: '0 8px 24px rgba(36,145,180,.14)', transition: 'box-shadow .2s ease, background .2s ease'
              }}
            >
              Возможности оркестратора
            </motion.a>

            <motion.button
              type="button"
              className="hero-cta hero-cta-secondary"
              onClick={() => navigate('/configurator')}
              whileHover={{ scale: 1.02, y: -1, backgroundColor: 'rgba(255,255,255,.07)' }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', minHeight: '50px',
                background: 'rgba(255,255,255,.025)', color: '#e5e9ed', border: '1px solid rgba(255,255,255,.14)', padding: '0 28px',
                borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.2px',
                backdropFilter: 'blur(10px)', transition: 'background-color .2s ease, border-color .2s ease'
              }}
            >
              Конфигуратор сервера
            </motion.button>
          </motion.div>
          <motion.div variants={premiumReveal} className="hero-capabilities" aria-label="Ключевые возможности">
            <span className="hero-capability">9 адаптеров протоколов</span>
            <span className="hero-capability">TAKE / UNPATCH</span>
            <span className="hero-capability">Tally + Automation</span>
            <span className="hero-capability">WebRTC Monitoring</span>
          </motion.div>
        </motion.div>
      </section>

      {/* 1. ПОДДЕРЖИВАЕМЫЕ ПРОТОКОЛЫ */}
      <section id="protocols" className="section-padding" style={{ padding: '100px 40px', backgroundColor: COLORS.pageBg, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          <SectionHeading
            eyebrow="INTEGRATIONS MATRIX"
            title="Один операторский контур. Разные протоколы."
            description="Gelix объединяет обнаружение устройств, инвентарь и коммутацию, сохраняя протокольные правила совместимости потоков."
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '24px' }}>
            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#f4f4f5', letterSpacing: '-0.02em' }}>NMOS</h3>
                <span style={{ fontSize: '10px', color: COLORS.tx, border: `1px solid ${COLORS.tx}`, padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>IS-04 / IS-05</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Собственный <strong>IS-04 Registry</strong> в экосистеме Gelix, работа с основным и резервным RDS. Обнаружение NMOS-ресурсов, регистрация из Discovery и прямая коммутация нод по IS-05.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard style={{ borderImage: 'linear-gradient(130deg, #FCA311, transparent) 1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#FCA311', letterSpacing: '-0.02em' }}>NDI</h3>
                <span style={{ fontSize: '10px', color: '#FCA311', border: '1px solid #FCA311', padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>SDK 6.2+ ADVANCED</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300, marginBottom: '18px' }}>
                Обнаружение источников через Find/mDNS и управление совместимыми приёмниками через Discovery Server и Recv Advertiser. Фоновая синхронизация инвентаря и единая NDI-матрица.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Find / mDNS', 'Discovery Server', 'Recv Advertiser'].map(type => (
                  <span key={type} style={{ fontSize: '10px', backgroundColor: 'rgba(252, 163, 17, 0.08)', color: '#FCA311', padding: '5px 9px', borderRadius: '4px', fontWeight: '600', border: '1px solid rgba(252,163,17,0.15)' }}>{type}</span>
                ))}
              </div>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#E63946', letterSpacing: '-0.02em' }}>DANTE</h3>
                <span style={{ fontSize: '10px', color: '#E63946', border: '1px solid #E63946', padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>MDNS + ARC</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Автоматическое обнаружение аудиоинфраструктуры, синхронизация TX/RX-каналов и управление подписками через Audinate ARC. Sample Rate и параметры каналов доступны в едином инвентаре.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: COLORS.warning, letterSpacing: '-0.02em' }}>EMBER+</h3>
                <span style={{ fontSize: '10px', color: COLORS.warning, border: `1px solid ${COLORS.warning}`, padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>DYNAMIC TREE</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Интерактивная работа с деревом параметров устройства, разметка TX/RX-путей и SDP-коммутация совместимых приёмников. Поддержка сложных вещательных маршрутизаторов через единый адаптер.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#f4f4f5', letterSpacing: '-0.02em' }}>LAWO V__MATRIX</h3>
                <span style={{ fontSize: '10px', color: COLORS.matrix, border: `1px solid ${COLORS.matrix}`, padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>C100 / AVP</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Отдельная интеграция с Lawo V__Matrix: чтение HTTP-схемы, обновления по WebSocket и SDP-коммутация. Оборудование C100 и AVP включается в общий инвентарь и матрицы Gelix.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: COLORS.tx, letterSpacing: '-0.02em' }}>GELIXMEDIA</h3>
                <span style={{ fontSize: '10px', color: COLORS.success, border: `1px solid ${COLORS.success}`, padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>ST 2110 → WEBRTC</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                RX-узел для визуального контроля ST 2110 в браузере и на программной панели. Управление маршрутом через TAKE/UNPATCH и автоматическое восстановление после перезапуска узла.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#4CC9F0', letterSpacing: '-0.02em' }}>OPENFLOW</h3>
                <span style={{ fontSize: '10px', color: '#4CC9F0', border: '1px solid #4CC9F0', padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>SDN NETWORK</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Собственный OpenFlow-контроллер для SDN-коммутаторов: регистрация по DPID, чтение портов и программное управление flow-правилами из общей матрицы маршрутизации.
              </p>
            </PremiumBentoCard>

            {/* ВНЕДРЕННАЯ КАРТОЧКА АППАРАТНОГО ОБЕСПЕЧЕНИЯ LES */}
            <PremiumBentoCard gridColumn="1 / -1">
              <div id="hardware" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '22px', fontWeight: '700', color: COLORS.success, letterSpacing: '-0.02em' }}>Поддержка аппаратных контроллеров LES GPI/O</h3>
                <span style={{ fontSize: '10px', color: COLORS.success, border: `1px solid ${COLORS.success}`, padding: '4px 10px', borderRadius: '4px', fontWeight: '700', animation: 'pulseGlow 3s infinite' }}>HARDWARE INTEGRATION</span>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300, marginBottom: '25px', maxWidth: '900px' }}>
                Оркестратор из коробки интегрирован с профессиональными аппаратными интерфейсами ввода-вывода. Поддержка стоечных модулей коммутации сигналов с удаленным сетевым мониторингом и управлением, прямое взаимодействие с дискретными входами и релейными выходами на примере <strong>LES KR-118RGE</strong>.
              </p>

              <LesDeviceGraphic />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginTop: '30px', borderTop: `1px solid ${COLORS.border}`, paddingTop: '25px' }}>
                <div>
                  <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>Модель: LES KR-118RGE</h4>
                  <p style={{ color: COLORS.textMuted, fontSize: '13px', lineHeight: '1.6', fontWeight: 300 }}>
                    Стоечный аппаратный модуль коммутации сигналов с поддержкой удаленного сетевого мониторинга и управления.
                  </p>
                </div>
                <div>
                  <h4 style={{ color: COLORS.success, fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>8 GPI Inputs</h4>
                  <p style={{ color: COLORS.textMuted, fontSize: '13px', lineHeight: '1.6', fontWeight: 300 }}>
                    Дискретные оптически развязанные входы для считывания внешних триггеров и команд автоматизации.
                  </p>
                </div>
                <div>
                  <h4 style={{ color: COLORS.rx, fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>12 GPO Outputs (с реле)</h4>
                  <p style={{ color: COLORS.textMuted, fontSize: '13px', lineHeight: '1.6', fontWeight: 300, margin: 0 }}>
                    Высоконадежные релейные выходы для коммутации внешнего оборудования, световой индикации и Tally-систем.
                  </p>
                </div>
              </div>
            </PremiumBentoCard>

          </div>
        </div>
      </section>

      {/* 2. ИНВЕНТАРЬ ИМЁН, ТЕГОВ И СТРУКТУРЫ */}
      <section id="inventory" className="section-padding" style={{ padding: '100px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={premiumReveal} style={{ marginBottom: '60px' }}>
          <span style={{ color: COLORS.matrix, fontSize: '11px', fontWeight: '700', letterSpacing: '2px', display: 'block', marginBottom: '10px' }}>ALGORITHMIC NAMING</span>
          <h2 className="section-title" style={{ fontSize: '36px', fontWeight: '200', letterSpacing: '-0.03em', margin: 0 }}>Абстракция имён и тегирование</h2>
          <p style={{ color: COLORS.textMuted, marginTop: '10px', fontSize: '15px', fontWeight: 300 }}>Гибкое управление отображением портов, логических каналов и метаданных на различных типах устройств.</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          {[
            { tag: 'Primary Name', desc: 'Главное имя потока в Gelix. Связанные MON/PANEL и имена followers могут обновляться каскадно по единым серверным правилам — без ручного переименования каждого канала.' },
            { tag: 'Auto Naming Preview', desc: 'Предпросмотр «было → стало» перед применением автоматического именования. Настройка префикса и стиля, предупреждения и защита пользовательских имён от перезаписи.' },
            { tag: 'Batch Actions', desc: 'Массовые операции над выделенными потоками: работа с тегами, добавление в матрицу и пакетное управление связями имён. Меньше повторяющихся действий на крупных инсталляциях.' },
            { tag: 'Stream View Analytics', desc: 'Единая таблица потоков с поддержкой сквозной фильтрации по Containers, Matrices, Matrix Tags, Tags и Primary Device Name. Обеспечивает мгновенный поиск нужных сигналов.' },
            { tag: 'Panel Name', desc: 'Короткая подпись до 8 символов для кнопок панелей. При автоматическом сокращении сохраняются суффиксы followers, чтобы аудио- и ANC-каналы оставались различимы.' },
            { tag: 'Name Origin', desc: 'Gelix различает имена, полученные от устройства, созданные автоматически и заданные пользователем. Происхождение имени видно при предпросмотре и учитывается при обработке.' },
            { tag: 'Tags & Matrix Tags', desc: 'Пользовательские теги для глобальной навигации и специализированные Matrix Tags для визуальной группировки связанных потоков (например, видео + аудио) в масштабных матрицах.' }
          ].map((item, i) => (
            <PremiumBentoCard key={i}>
              <h4 style={{ fontFamily: 'monospace', color: COLORS.matrix, fontSize: '20px', fontWeight: '700', marginBottom: '16px', letterSpacing: '-0.02em' }}>
                [{item.tag}]
              </h4>
              <p style={{ fontSize: '14px', color: COLORS.textMuted, lineHeight: '1.65', fontWeight: 300 }}>
                {item.desc}
              </p>
            </PremiumBentoCard>
          ))}
        </div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={premiumReveal} style={{ marginTop: '100px', marginBottom: '50px' }}>
          <span style={{ color: COLORS.folder, fontSize: '11px', fontWeight: '700', letterSpacing: '2px', display: 'block', marginBottom: '10px' }}>HIERARCHY & GROUPING</span>
          <h2 className="section-title" style={{ fontSize: '36px', fontWeight: '200', letterSpacing: '-0.03em', margin: 0 }}>Иерархия инвентаря: Папки и Контейнеры</h2>
          <p style={{ color: COLORS.textMuted, marginTop: '10px', fontSize: '15px', fontWeight: 300, maxWidth: '800px' }}>
            Оркестратор поддерживает бесконечную вложенность древовидной структуры. Вы можете воссоздать физическую топологию телецентра (здания, студии, аппаратные), используя логические папки и строго типизированные виртуальные контейнеры.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }} className="features-grid">
          <PremiumBentoCard style={{ borderImage: `linear-gradient(130deg, ${COLORS.folder}, transparent) 1` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
              <PromoFolderIcon color={COLORS.folder} />
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: COLORS.folder, margin: 0 }}>Логические папки</h3>
            </div>
            <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
              Классические узлы группировки без привязки к типам потоков. Поддерживают неограниченную вложенность и служат каркасом для организации тысяч сигналов по локациям или проектам.
            </p>
          </PremiumBentoCard>

          <PremiumBentoCard style={{ borderImage: `linear-gradient(130deg, ${COLORS.container}, transparent) 1` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
              <PromoContainerIcon color={COLORS.container} />
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: COLORS.container, margin: 0 }}>Tx Контейнеры</h3>
            </div>
            <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
              Специализированные слоты (Senders), предназначенные исключительно для источников сигналов. Подсвечиваются бирюзовым цветом и автоматически наследуют теги группы на все вложенные потоки.
            </p>
          </PremiumBentoCard>

          <PremiumBentoCard style={{ borderImage: `linear-gradient(130deg, ${COLORS.rx}, transparent) 1` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
              <PromoContainerIcon color={COLORS.rx} />
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: COLORS.rx, margin: 0 }}>Rx Контейнеры</h3>
            </div>
            <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
              Изолированные контейнеры приемников (Receivers) оранжевого цвета. Радикально упрощают навигацию и поиск конечных точек маршрутизации для построения масштабных матриц.
            </p>
          </PremiumBentoCard>

          <PremiumBentoCard gridColumn="span 3" style={{ background: 'linear-gradient(130deg, rgba(255, 77, 77, 0.1), transparent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '14px' }}>
              <div style={{ width: '8px', height: '8px', backgroundColor: COLORS.error, borderRadius: '50%', boxShadow: `0 0 10px ${COLORS.error}` }}></div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#fff', margin: 0 }}>Топологическая защита и валидация (Conflict Checks)</h3>
            </div>
            <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
              Система оснащена встроенным механизмом <strong>Strict Validation</strong>. Оркестратор аппаратно резервирует контейнер под первый добавленный тип потока. Любая попытка смешать исходящие (Tx) и входящие (Rx) потоки внутри одного контейнера будет автоматически заблокирована, а интерфейс мгновенно просигнализирует о топологическом конфликте красным цветом индикации.
            </p>
          </PremiumBentoCard>
        </div>
      </section>

      {/* 3. ОПЕРАЦИОННЫЙ КОНТУР */}
      <section id="operations" className="section-padding" style={{ padding: '100px 40px', backgroundColor: COLORS.pageBg, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <SectionHeading
            eyebrow="OPERATIONAL CONTROL"
            title="Не просто матрица. Полный операционный контур."
            description="От безопасного переключения и визуального контроля до эфирной индикации и событийной автоматизации — в одной системе."
            color={COLORS.rx}
          />

          <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px' }}>
            <PremiumBentoCard style={{ background: 'linear-gradient(145deg, rgba(255,158,0,.2), rgba(22,22,26,.2) 60%)' }}>
              <CardHeading icon="lock" title="Stream Lock" badge="ON-AIR SAFETY" color={COLORS.rx} />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Блокировка приёмника от чужих коммутаций. Владелец сохраняет контроль, а обход защиты доступен только пользователю со специальным правом и фиксируется в аудите.
              </p>
              <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,.06)', fontSize: '11px', fontFamily: 'monospace' }}>
                  <span style={{ color: '#d4d4d8' }}>RX / PROGRAM</span><span style={{ color: COLORS.rx }}>LOCKED</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '14px 0 0', fontSize: '11px', fontFamily: 'monospace' }}>
                  <span style={{ color: '#d4d4d8' }}>FOLLOWERS</span><span style={{ color: COLORS.matrix }}>GROUP LOCK</span>
                </div>
              </div>
              <p style={{ marginTop: '20px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>
                Групповая блокировка лидера и followers, индикация владельца и состояния на Grid-панелях.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 2">
              <CardHeading icon="tally" title="Tally и TSL 3.1" badge="LIVE SIGNALING" color={COLORS.error} />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300, maxWidth: '700px' }}>
                Пользовательские состояния с цветом и приоритетом распространяются по графу коммутаций. Gelix рассчитывает зависимости между источниками и приёмниками и передаёт индикацию на UMD-панели.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '24px 0' }}>
                {[
                  { label: 'PGM / ON AIR', color: '#ff4d4d' },
                  { label: 'PVW / PREVIEW', color: '#28f755' },
                  { label: 'CUSTOM STATES', color: '#a855f7' }
                ].map((state) => (
                  <span key={state.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '9px 12px', border: `1px solid ${state.color}40`, borderRadius: '6px', color: state.color, background: `${state.color}0A`, font: '700 11px/1.2 monospace' }}>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: state.color, boxShadow: `0 0 10px ${state.color}` }} />{state.label}
                  </span>
                ))}
              </div>
              <div className="rules-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>
                <div><strong style={{ color: '#f4f4f5', display: 'block', marginBottom: '5px' }}>Каскад по маршрутам</strong>Автоматический пересчёт tally при TAKE, UNPATCH и изменении состояний.</div>
                <div><strong style={{ color: '#f4f4f5', display: 'block', marginBottom: '5px' }}>UMD по TSL 3.1</strong>Локальные и глобальные таблицы адресов, передача по UDP или TCP.</div>
              </div>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 2">
              <div id="monitoring">
                <CardHeading icon="monitor" title="GelixMedia: видео там, где работает оператор" badge="WEBRTC / RX" color={COLORS.tx} />
              </div>
              <div className="monitor-shell" aria-hidden="true">
                <div className="monitor-toolbar"><span>GELIXMEDIA / MULTIVIEW</span><span style={{ color: COLORS.success }}>● ROUTES ACTIVE</span></div>
                <div className="monitor-grid">
                  {['CAM 01 / ST 2110', 'CAM 02 / ST 2110', 'STUDIO / PROGRAM', 'STUDIO / PREVIEW'].map((label) => <div className="monitor-cell" key={label}>{label}</div>)}
                </div>
              </div>
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Узел GelixMedia принимает ST 2110 и предоставляет WebRTC-просмотр через защищённый backend. Видеовиджет встраивается прямо в Grid-панель — рядом с кнопками коммутации и блокировками.
              </p>
              <p style={{ marginTop: '14px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>
                <strong style={{ color: COLORS.success }}>Self-healing:</strong> после перезапуска или возвращения недоступного узла сохранённые маршруты применяются повторно.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <CardHeading icon="panel" title="Панели и рабочие места" badge="PANEL V3" color={COLORS.matrix} />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300 }}>
                Страницы, папки и дерево навигации для Grid и Model1. Live preview в конструкторе, стабильные идентификаторы виджетов и независимые TX/RX-зоны.
              </p>
              <div style={{ margin: '22px 0', padding: '16px 0', borderTop: '1px solid rgba(255,255,255,.08)', borderBottom: '1px solid rgba(255,255,255,.08)', font: '600 11px/2 monospace', color: '#a1a1aa' }}>
                <div style={{ color: COLORS.matrix }}>STUDIO 01</div>
                <div style={{ paddingLeft: '16px' }}>├─ PROGRAM</div>
                <div style={{ paddingLeft: '16px' }}>├─ PREVIEW</div>
                <div style={{ paddingLeft: '16px' }}>└─ ENGINEERING</div>
              </div>
              <p style={{ color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>
                Произвольная сетка Grid, эмулятор Model1 и режимы Direct Take / Armed Take под разные сценарии работы.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 3">
              <CardHeading icon="automation" title="Rules Engine: автоматизация по событиям, а не только по расписанию" badge="EVENT → CONDITION → ACTION" color={COLORS.success} />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.7', fontWeight: 300, maxWidth: '850px' }}>
                Графы правил связывают события медиасети с условиями и действиями. Коммутации выполняются через то же ядро, что и ручные команды оператора, — с проверками совместимости, Stream Lock и аудитом.
              </p>
              <div className="automation-scenarios">
                <div className="automation-scenario">
                  <span style={{ color: COLORS.success, font: '700 10px/1.4 monospace', letterSpacing: '1px' }}>GPI → CONDITION → SALVO</span>
                  <p style={{ marginTop: '10px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>Аппаратный сигнал запускает проверку условий и заранее подготовленную последовательность действий.</p>
                </div>
                <div className="automation-scenario">
                  <span style={{ color: COLORS.tx, font: '700 10px/1.4 monospace', letterSpacing: '1px' }}>MATRIX CHANGE → RULE GRAPH</span>
                  <p style={{ marginTop: '10px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>Изменение маршрута, Tally или Stream Lock становится событием для последующей автоматизации.</p>
                </div>
                <div className="automation-scenario">
                  <span style={{ color: COLORS.rx, font: '700 10px/1.4 monospace', letterSpacing: '1px' }}>CRON / PANEL → TAKE</span>
                  <p style={{ marginTop: '10px', color: '#a1a1aa', fontSize: '13px', lineHeight: 1.65 }}>Точное время, cron, нажатие панели или ручной Salvo запускают TAKE, UNPATCH и другие действия.</p>
                </div>
              </div>
            </PremiumBentoCard>
          </div>
        </div>
      </section>

      {/* 4. ТЕХНИЧЕСКИЕ ФИЧИ */}
      <section id="features" className="section-padding" style={{ padding: '100px 40px', backgroundColor: COLORS.background, borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <SectionHeading
            eyebrow="CORE ARCHITECTURE"
            title="Технологическая основа Gelix"
            description="Единое ядро коммутации, realtime-обновления, безопасность и эксплуатационный контроль без лишних внешних зависимостей."
            color={COLORS.success}
            align="center"
          />

          <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            <PremiumBentoCard gridColumn="span 2">
              <CardHeading icon="matrix" color={COLORS.matrix} title="Матрицы для больших инсталляций" eyebrow="ROUTING WORKSPACE" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', marginBottom: '18px', fontWeight: 300 }}>
                Виртуализация списков сохраняет интерфейс отзывчивым при работе с большими Matrix и Inventory. Оператор видит только нужный фрагмент коммутационного поля, а не тысячи одновременно отрисованных элементов.
              </p>
              <ul style={{ fontSize: '13px', color: COLORS.textMuted, paddingLeft: '18px', lineHeight: '1.75', fontWeight: 300 }}>
                <li><strong>Smart Navigation:</strong> клик по RX подсвечивает назначенный TX и автоматически находит его в списке.</li>
                <li><strong>Matrix Snapshots:</strong> редактирование снимка, предпросмотр изменений и подтверждение через Take / Cancel; вызов с HW/SW-панелей.</li>
                <li><strong>Salvos:</strong> макрокоманды для группового переключения кросспоинтов одним действием.</li>
                <li><strong>Bundling / Followers:</strong> связанные каналы и сопровождающие маршруты, группировка и поиск по SearchTags.</li>
              </ul>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <CardHeading icon="core" color={COLORS.tx} title="Realtime Core" eyebrow="SYNCHRONIZED STATE" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Асинхронная очередь команд сериализует операции по каждому RX. Общий конвейер TAKE / UNPATCH возвращает результат выполнения, а клиенты получают бинарные delta-обновления вместо полной перезагрузки матрицы.
              </p>
              <div className="latency-value" style={{
                fontSize: '32px', lineHeight: 1.12, fontWeight: '800', fontFamily: 'Inter, sans-serif', letterSpacing: '-0.035em',
                background: 'linear-gradient(180deg, #ffffff 30%, #4cc9f0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                marginTop: '28px', transition: 'all 0.3s ease'
              }}>
                LIVE STATE<br />BINARY DELTAS
              </div>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <CardHeading icon="panel" color={COLORS.rx} title="Единый движок панелей" eyebrow="HARDWARE + SOFTWARE" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Model1 и Grid используют общую модель страниц, папок и кнопок. Доступны Stream Lock, Salvo, WebRTC, режимы Direct / Armed Take и синхронизация состояния с матрицей.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 2">
              <CardHeading icon="automation" color={COLORS.success} title="Единая логика управления" eyebrow="RULES + PROTOCOL MASTER" />
              <div className="rules-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '20px', fontSize: '13px', lineHeight: '1.65' }}>
                <div>
                  <strong style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>Rules Engine & Scheduler</strong>
                  <span style={{ color: COLORS.textMuted }}>Условия IF / AND / OR / XOR, расписание и действия над матрицами, панелями и индикацией объединены в проверяемые сценарии.</span>
                </div>
                <div>
                  <strong style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>ProtocolMaster & Tally</strong>
                  <span style={{ color: COLORS.textMuted }}>Общий конвейер TAKE / UNPATCH скрывает различия адаптеров, а TallyEngine рассчитывает состояния и каскадную индикацию.</span>
                </div>
              </div>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 2">
              <CardHeading icon="security" color={COLORS.tx} title="Доступ по ролям и ресурсам" eyebrow="RBAC + JWT" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Профили SuperAdmin, Admin, Operator и Viewer дополняются группами и разрешениями на конкретные матрицы и панели. Отдельно управляются Recall Snapshot и lock:override; сетевые запросы проверяются через JWT-авторизацию.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <CardHeading icon="backup" color={COLORS.success} title="Автоматические бэкапы" eyebrow="CONFIGURATION SAFETY" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Перед обновлением ядра создаётся дамп базы данных и передаётся в лаунчер, сохраняя конфигурацию системы для последующего восстановления через штатные инструменты эксплуатации.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 2">
              <CardHeading icon="audit" color={COLORS.matrix} title="Журнал операций и диагностика" eyebrow="AUDIT TRAIL" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Инициатор, матрица, TX / RX, время и результат каждой операции собраны в едином журнале. Фильтры по пользователю, ресурсу и статусу помогают восстановить последовательность событий и найти источник ошибки.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard>
              <CardHeading icon="license" color={COLORS.rx} title="Модульные лицензии" eyebrow="SIGNED LICENSE" />
              <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                Подписанная лицензия задаёт срок действия, лимиты и доступные протоколы. Matrix, Automation и Tally подключаются как отдельные функциональные модули.
              </p>
            </PremiumBentoCard>

            <PremiumBentoCard gridColumn="span 3">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '30px' }}>
                <div style={{ flex: '1 1 400px' }}>
                  <h3 style={{ fontSize: '22px', color: '#fff', marginBottom: '14px', fontWeight: '700', letterSpacing: '-0.01em' }}>Технологический стек</h3>
                  <p style={{ fontSize: '14px', color: COLORS.textLight, lineHeight: '1.65', fontWeight: 300 }}>
                    Единое приложение объединяет веб-интерфейс, серверную логику и PostgreSQL. SignalR доставляет realtime-изменения клиентам, а контейнерная архитектура упрощает развёртывание и сопровождение системы.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', flex: '1 1 350px' }}>
                   <div style={{ flex: '1 1 150px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: `1px solid ${COLORS.border}` }}>
                      <span style={{ color: COLORS.tx, fontSize: '10px', fontWeight: '700', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>FRONTEND (ИНТЕРФЕЙС)</span>
                      <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600' }}>React</span>
                   </div>
                   <div style={{ flex: '1 1 150px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: `1px solid ${COLORS.border}` }}>
                      <span style={{ color: COLORS.matrix, fontSize: '10px', fontWeight: '700', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>BACKEND (ЛОГИКА)</span>
                      <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600', display: 'block' }}>ASP.NET Core</span>
                      <span style={{ color: COLORS.textMuted, fontSize: '12px', marginTop: '4px', display: 'block', lineHeight: '1.4' }}>Identity, JWT, SignalR</span>
                   </div>
                   <div style={{ flex: '1 1 150px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: `1px solid ${COLORS.border}` }}>
                      <span style={{ color: COLORS.rx, fontSize: '10px', fontWeight: '700', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>DATABASE (ДАННЫЕ)</span>
                      <span style={{ color: '#fff', fontSize: '14px', fontWeight: '600', display: 'block' }}>PostgreSQL</span>
                      <span style={{ color: COLORS.textMuted, fontSize: '12px', marginTop: '4px', display: 'block', lineHeight: '1.4' }}>EF Core + Npgsql</span>
                   </div>
                </div>
              </div>
            </PremiumBentoCard>
          </div>
        </div>
      </section>

      {/* АРХИТЕКТУРА РАЗВЕРТЫВАНИЯ */}
      <section className="section-padding" style={{ padding: '100px 40px', maxWidth: '900px', margin: '0 auto', textAlign: 'center', position: 'relative' }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={premiumReveal}>
          <h2 className="section-title" style={{ fontSize: '32px', fontWeight: '200', letterSpacing: '-0.03em', marginBottom: '14px' }}>Гибкое развёртывание</h2>
          <p style={{ color: COLORS.textMuted, maxWidth: '600px', margin: '0 auto 35px', fontSize: '15px', lineHeight: '1.6', fontWeight: 300 }}>
            Веб-интерфейс полностью контейнеризирован на базе Docker-архитектуры. Для инженеров развертывание инсталляционных пакетов автоматизировано через кроссплатформенный настольный лаунчер и универсальный CLI-инсталлятор.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { label: 'Web-Based', color: COLORS.success }, 
              { label: 'Docker Architecture', color: COLORS.tx },
              { label: 'Config Manage', color: COLORS.matrix }
            ].map(badge => (
              <motion.div 
                key={badge.label}
                whileHover={{ scale: 1.05, y: -2, boxShadow: `0 0 15px ${badge.color}40`, borderColor: badge.color }}
                style={{ 
                  fontSize: '12px', color: '#fff', border: `1px solid ${badge.color}60`, padding: '8px 18px', 
                  borderRadius: '6px', fontFamily: 'monospace', backgroundColor: 'rgba(22, 22, 26, 0.6)',
                  boxShadow: `0 0 8px ${badge.color}15`, cursor: 'default', fontWeight: '600', letterSpacing: '0.5px', transition: 'background-color 0.3s ease'
                }}
              >
                {badge.label}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ИНФОРМАЦИЯ О РАЗРАБОТЧИКАХ */}
      {/* OpSec: раздел «Команда» скрыт с публичного сайта (имена и фото сотрудников). Не удалять — восстановить, раскомментировав блок и импорты *Img вверху файла.
      <section id="team" className="section-padding" style={{ padding: '100px 40px', maxWidth: '1200px', margin: '0 auto', borderTop: `1px solid ${COLORS.border}` }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={premiumReveal} style={{ marginBottom: '60px', textAlign: 'center' }}>
          <span style={{ color: COLORS.matrix, fontSize: '11px', fontWeight: '700', letterSpacing: '2px', display: 'block', marginBottom: '10px' }}>DEVELOPMENT TEAM</span>
          <h2 className="section-title" style={{ fontSize: '36px', fontWeight: '200', letterSpacing: '-0.03em', margin: 0 }}>Команда проекта Gelix</h2>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', justifyContent: 'center' }}>
          <PremiumBentoCard className="card-maxim">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '110px', height: '110px', marginBottom: '24px' }}>
                <img src={MaximImg} alt="Максим Кривцов" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${COLORS.rx}`, boxShadow: `0 0 15px ${COLORS.rx}20` }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#fff', marginBottom: '6px', letterSpacing: '-0.01em' }}>Максим Кривцов</h3>
              <p style={{ fontSize: '13px', color: COLORS.rx, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Product Owner</p>
            </div>
          </PremiumBentoCard>

          <PremiumBentoCard className="card-artem">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '110px', height: '110px', marginBottom: '24px' }}>
                <img src={ArtemImg} alt="Артем Барабаш" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${COLORS.tx}`, boxShadow: `0 0 15px ${COLORS.tx}20` }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#fff', marginBottom: '6px', letterSpacing: '-0.01em' }}>Артем Барабаш</h3>
              <p style={{ fontSize: '13px', color: COLORS.tx, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Technical Lead & Lead Developer</p>
            </div>
          </PremiumBentoCard>

          <PremiumBentoCard className="card-tolik">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '110px', height: '110px', marginBottom: '24px' }}>
                <img src={TolikImg} alt="Анатолий Овчинников" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${COLORS.matrix}`, boxShadow: `0 0 15px ${COLORS.matrix}20` }} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#fff', marginBottom: '6px', letterSpacing: '-0.01em' }}>Анатолий Овчинников</h3>
              <p style={{ fontSize: '13px', color: COLORS.matrix, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Software Developer</p>
            </div>
          </PremiumBentoCard>
        </div>
      </section>
      */}

      <footer style={{ padding: '40px', textAlign: 'center', borderTop: `1px solid ${COLORS.border}`, color: COLORS.textDark, fontSize: '12px', fontWeight: 300, letterSpacing: '0.5px' }}>
        <p>© 2026 Gelix Systems. Все права защищены. Разработано для критически важных медиа-сетей.</p>
      </footer>
    </div>
  );
};

export default Home;