import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import GelixMark3D from '../components/GelixMark3D';
import LogoMarkReference from '../assets/LogoMarkReference.webp';

const MODES = [
  {
    id: 'aura',
    number: '01',
    title: 'AURA',
    subtitle: 'Спокойное энергетическое поле',
    description: 'Минимальное движение, мягкое дыхание кромок и последовательные импульсы перемычек.',
  },
  {
    id: 'flow',
    number: '02',
    title: 'FLOW',
    subtitle: 'Более выраженный объём',
    description: 'Глубокий медленный yaw, подвижный студийный свет и более заметная энергия граней.',
  },
];

const VIEWS = [
  { id: 'front', label: 'Фронт' },
  { id: 'orbit', label: '3/4' },
  { id: 'side', label: 'Профиль' },
];

const LogoLab = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('aura');
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState('front');
  const [light, setLight] = useState(1);
  const [introKey, setIntroKey] = useState(0);
  const [compare, setCompare] = useState(false);
  const [stats, setStats] = useState({});
  const handleStats = useCallback((nextStats) => setStats(nextStats), []);

  useEffect(() => {
    document.title = 'Gelix Logo Lab — интерактивный 3D-знак';
  }, []);

  const replayIntro = () => {
    setPlaying(true);
    setIntroKey((value) => value + 1);
  };

  return (
    <div className="logo-lab">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        .logo-lab { min-height: 100dvh; color: #f4f4f5; background: #09090b; font-family: Inter, sans-serif; overflow-x: hidden; }
        .logo-lab * { box-sizing: border-box; }
        .lab-header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 18px 36px; border-bottom: 1px solid rgba(255,255,255,.08); background: rgba(9,9,11,.82); backdrop-filter: blur(24px); }
        .lab-brand { display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 750; letter-spacing: 1.4px; }
        .lab-brand img { width: 19px; height: 34px; object-fit: contain; }
        .lab-brand span span { color: #71717a; font-weight: 350; }
        .lab-back { min-height: 40px; padding: 0; color: #4cc9f0; background: none; border: 0; font: 650 11px/1 Inter, sans-serif; letter-spacing: 1px; cursor: pointer; }
        .lab-main { width: min(1440px, 100%); margin: 0 auto; padding: 46px 36px 56px; }
        .lab-kicker { margin-bottom: 10px; color: #4cc9f0; font-size: 10px; font-weight: 750; letter-spacing: 2px; }
        .lab-title { margin: 0; font-size: clamp(30px, 3vw, 44px); font-weight: 250; letter-spacing: -.035em; }
        .lab-lead { max-width: 700px; margin: 14px 0 32px; color: #8f8f98; font-size: 14px; font-weight: 300; line-height: 1.7; }
        .lab-layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 22px; align-items: stretch; }
        .lab-preview, .lab-controls, .lab-note { border: 1px solid rgba(255,255,255,.09); border-radius: 14px; background: linear-gradient(145deg, rgba(25,25,30,.92), rgba(13,13,17,.94)); box-shadow: 0 24px 80px rgba(0,0,0,.24); }
        .lab-preview { min-width: 0; overflow: hidden; }
        .lab-toolbar { min-height: 58px; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,.07); }
        .lab-live { display: flex; align-items: center; gap: 8px; color: #a1a1aa; font: 650 10px/1.4 monospace; letter-spacing: .8px; }
        .lab-live::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #28f755; box-shadow: 0 0 12px rgba(40,247,85,.65); }
        .lab-views { display: flex; gap: 5px; padding: 4px; border: 1px solid rgba(255,255,255,.07); border-radius: 7px; background: rgba(0,0,0,.2); }
        .lab-views button { min-height: 30px; padding: 0 11px; border: 0; border-radius: 4px; color: #71717a; background: transparent; font: 600 10px/1 Inter, sans-serif; cursor: pointer; }
        .lab-views button.active { color: #dffaff; background: rgba(76,201,240,.13); }
        .lab-stage { position: relative; height: 610px; overflow: hidden; background: radial-gradient(circle at 50% 43%, rgba(13,110,190,.15), transparent 34%), radial-gradient(circle at 50% 50%, #0d1018, #09090b 72%); }
        .lab-stage::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .24; background-image: linear-gradient(rgba(76,201,240,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(76,201,240,.06) 1px, transparent 1px); background-size: 48px 48px; mask-image: radial-gradient(circle, black, transparent 72%); }
        .lab-stage::after { content: ''; position: absolute; left: 50%; top: 50%; width: 420px; height: 420px; transform: translate(-50%,-50%); border: 1px solid rgba(76,201,240,.1); border-radius: 50%; box-shadow: 0 0 90px rgba(76,201,240,.08), inset 0 0 90px rgba(76,201,240,.04); pointer-events: none; }
        .lab-canvas { position: absolute; inset: 0; z-index: 2; }
        .lab-stage.is-compare .lab-canvas { left: 50%; }
        .lab-reference { position: absolute; inset: 0 50% 0 0; z-index: 2; display: grid; place-items: center; border-right: 1px solid rgba(255,255,255,.08); }
        .lab-reference img { width: min(54%, 230px); max-height: 78%; object-fit: contain; filter: drop-shadow(0 0 24px rgba(76,201,240,.12)); }
        .lab-reference span, .lab-model-label { position: absolute; top: 20px; left: 20px; color: #71717a; font: 650 9px/1.4 monospace; letter-spacing: 1.2px; }
        .lab-model-label { left: calc(50% + 20px); }
        .lab-stage-footer { position: absolute; z-index: 3; left: 20px; right: 20px; bottom: 16px; display: flex; justify-content: space-between; gap: 16px; color: #5f6874; font: 550 9px/1.5 monospace; letter-spacing: .8px; pointer-events: none; }
        .lab-controls { padding: 24px; }
        .lab-section + .lab-section { margin-top: 25px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,.07); }
        .lab-section-title { margin: 0 0 14px; color: #71717a; font-size: 9px; font-weight: 750; letter-spacing: 1.6px; text-transform: uppercase; }
        .lab-mode { width: 100%; display: grid; grid-template-columns: 28px 1fr; gap: 11px; padding: 14px; text-align: left; border: 1px solid rgba(255,255,255,.07); border-radius: 9px; color: #a1a1aa; background: rgba(255,255,255,.018); cursor: pointer; transition: border-color .2s, background .2s; }
        .lab-mode + .lab-mode { margin-top: 9px; }
        .lab-mode.active { border-color: rgba(76,201,240,.38); background: rgba(76,201,240,.065); }
        .lab-mode-number { color: #4cc9f0; font: 600 10px/1.4 monospace; }
        .lab-mode strong { display: block; color: #f4f4f5; font-size: 12px; letter-spacing: 1px; }
        .lab-mode small { display: block; margin-top: 5px; color: #8f8f98; font-size: 11px; line-height: 1.45; }
        .lab-mode-description { min-height: 54px; margin: 13px 2px 0; color: #71717a; font-size: 11px; line-height: 1.6; }
        .lab-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
        .lab-action { min-height: 42px; border: 1px solid rgba(255,255,255,.1); border-radius: 7px; color: #e4e4e7; background: rgba(255,255,255,.035); font: 600 11px/1 Inter, sans-serif; cursor: pointer; }
        .lab-action.primary { color: #061014; border-color: transparent; background: #4cc9f0; }
        .lab-range-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; color: #a1a1aa; font-size: 11px; }
        .lab-range-head output { color: #4cc9f0; font-family: monospace; }
        .lab-range { width: 100%; accent-color: #4cc9f0; cursor: pointer; }
        .lab-compare { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 0; color: #a1a1aa; background: none; border: 0; font: 500 11px/1.4 Inter, sans-serif; cursor: pointer; }
        .lab-switch { position: relative; width: 36px; height: 20px; flex: 0 0 auto; border: 1px solid rgba(255,255,255,.13); border-radius: 20px; background: #18181b; }
        .lab-switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 12px; height: 12px; border-radius: 50%; background: #71717a; transition: transform .2s, background .2s; }
        .lab-compare[aria-pressed="true"] .lab-switch { border-color: rgba(76,201,240,.4); background: rgba(76,201,240,.12); }
        .lab-compare[aria-pressed="true"] .lab-switch::after { transform: translateX(16px); background: #4cc9f0; }
        .lab-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
        .lab-stat { padding: 11px; border-radius: 7px; background: rgba(255,255,255,.025); }
        .lab-stat span { display: block; color: #5f6874; font: 600 8px/1.4 monospace; letter-spacing: 1px; }
        .lab-stat strong { display: block; margin-top: 5px; color: #d4d4d8; font: 600 13px/1.2 monospace; }
        .lab-notes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; margin-top: 22px; }
        .lab-note { padding: 22px; }
        .lab-note span { color: #4cc9f0; font: 650 9px/1.4 monospace; letter-spacing: 1.2px; }
        .lab-note h2 { margin: 9px 0 8px; font-size: 15px; font-weight: 600; }
        .lab-note p { margin: 0; color: #71717a; font-size: 12px; font-weight: 300; line-height: 1.65; }
        @media (max-width: 1050px) { .lab-layout { grid-template-columns: minmax(0, 1fr) 300px; } .lab-stage { height: 560px; } }
        @media (max-width: 860px) { .lab-layout { grid-template-columns: 1fr; } .lab-controls { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; } .lab-section + .lab-section { margin-top: 0; padding-top: 0; padding-left: 24px; border-top: 0; border-left: 1px solid rgba(255,255,255,.07); } .lab-notes { grid-template-columns: 1fr; } }
        @media (max-width: 600px) { .lab-header { padding: 14px 18px; } .lab-brand span span { display: block; margin-top: 3px; font-size: 9px; } .lab-back { max-width: 110px; text-align: right; font-size: 9px; line-height: 1.4; } .lab-main { padding: 32px 16px 40px; } .lab-lead { margin-bottom: 24px; } .lab-toolbar { align-items: flex-start; flex-direction: column; } .lab-stage { height: 510px; } .lab-stage::after { width: 300px; height: 300px; } .lab-stage.is-compare .lab-canvas { left: 0; top: 50%; } .lab-reference { inset: 0 0 50% 0; border-right: 0; border-bottom: 1px solid rgba(255,255,255,.08); } .lab-reference img { max-height: 82%; width: 34%; } .lab-model-label { display: none; } .lab-stage-footer { flex-direction: column; gap: 2px; } .lab-controls { display: block; padding: 20px; } .lab-section + .lab-section { margin-top: 24px; padding-top: 23px; padding-left: 0; border-top: 1px solid rgba(255,255,255,.07); border-left: 0; } }
        @media (prefers-reduced-motion: reduce) { .logo-lab * { scroll-behavior: auto !important; transition: none !important; } }
      `}</style>

      <header className="lab-header">
        <div className="lab-brand">
          <img src={LogoMarkReference} alt="" />
          <span>GELIX <span>/ LOGO LAB</span></span>
        </div>
        <button className="lab-back" type="button" onClick={() => navigate('/')}>← НАЗАД К САЙТУ</button>
      </header>

      <main className="lab-main">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <div className="lab-kicker">PARAMETRIC IDENTITY / REALTIME PROTOTYPE</div>
          <h1 className="lab-title">Знак Gelix в трёх измерениях</h1>
          <p className="lab-lead">Изолированный стенд для проверки силуэта, материалов и характера движения. Основной hero сайта не изменён.</p>
        </motion.div>

        <div className="lab-layout">
          <motion.section className="lab-preview" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08 }} aria-label="Предпросмотр 3D-знака">
            <div className="lab-toolbar">
              <div className="lab-live">REALTIME / THREE.JS</div>
              <div className="lab-views" aria-label="Ракурс модели">
                {VIEWS.map((item) => (
                  <button key={item.id} type="button" className={view === item.id ? 'active' : ''} aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>
                ))}
              </div>
            </div>
            <div className={`lab-stage${compare ? ' is-compare' : ''}`}>
              {compare && (
                <div className="lab-reference">
                  <span>ORIGINAL / PNG</span>
                  <img src={LogoMarkReference} alt="Исходный растровый знак Gelix" />
                </div>
              )}
              {compare && <span className="lab-model-label">PARAMETRIC / 3D</span>}
              <div className="lab-canvas">
                <GelixMark3D mode={mode} playing={playing} view={view} light={light} introKey={introKey} onStats={handleStats} />
              </div>
              <div className="lab-stage-footer">
                <span>POINTER → PARALLAX</span>
                <span>DPR CAP 1.5 / MOBILE 1.25</span>
              </div>
            </div>
          </motion.section>

          <motion.aside className="lab-controls" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65, delay: 0.14 }} aria-label="Параметры модели">
            <section className="lab-section">
              <h2 className="lab-section-title">Характер анимации</h2>
              {MODES.map((item) => (
                <button key={item.id} type="button" className={`lab-mode${mode === item.id ? ' active' : ''}`} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
                  <span className="lab-mode-number">{item.number}</span>
                  <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                </button>
              ))}
              <p className="lab-mode-description">{MODES.find((item) => item.id === mode)?.description}</p>
            </section>

            <section className="lab-section">
              <h2 className="lab-section-title">Воспроизведение</h2>
              <div className="lab-actions">
                <button className="lab-action" type="button" onClick={() => setPlaying((value) => !value)}>{playing ? 'Пауза' : 'Продолжить'}</button>
                <button className="lab-action primary" type="button" onClick={replayIntro}>Повторить intro</button>
              </div>
            </section>

            <section className="lab-section">
              <h2 className="lab-section-title">Студийный свет</h2>
              <div className="lab-range-head"><label htmlFor="lab-light">Интенсивность</label><output htmlFor="lab-light">{Math.round(light * 100)}%</output></div>
              <input id="lab-light" className="lab-range" type="range" min="0.65" max="1.35" step="0.05" value={light} onChange={(event) => setLight(Number(event.target.value))} />
            </section>

            <section className="lab-section">
              <h2 className="lab-section-title">Контроль формы</h2>
              <button className="lab-compare" type="button" aria-pressed={compare} onClick={() => setCompare((value) => !value)}>
                <span>Сравнить с исходником</span><span className="lab-switch" aria-hidden="true" />
              </button>
            </section>

            <section className="lab-section">
              <h2 className="lab-section-title">Телеметрия сцены</h2>
              <div className="lab-stats">
                <div className="lab-stat"><span>FPS</span><strong>{stats.fps ?? '—'}</strong></div>
                <div className="lab-stat"><span>DRAW CALLS</span><strong>{stats.calls ?? '—'}</strong></div>
                <div className="lab-stat"><span>TRIANGLES</span><strong>{stats.triangles?.toLocaleString('ru-RU') ?? '—'}</strong></div>
                <div className="lab-stat"><span>PIXEL RATIO</span><strong>{stats.dpr?.toFixed(2) ?? '—'}</strong></div>
              </div>
            </section>
          </motion.aside>
        </div>

        <section className="lab-notes" aria-label="Технические особенности прототипа">
          <article className="lab-note"><span>01 / GEOMETRY</span><h2>Не выдавленный PNG</h2><p>Две независимые ленты построены по параметрическим кривым. Ширина, кручение, толщина и закругление контролируются отдельно.</p></article>
          <article className="lab-note"><span>02 / MATERIAL</span><h2>Разные стороны ленты</h2><p>Бирюзовая лицевая поверхность, глубокий синий reverse, отдельные кромки и PBR-отражения студийного окружения.</p></article>
          <article className="lab-note"><span>03 / RUNTIME</span><h2>Ресурсы под контролем</h2><p>Рендер останавливается вне экрана и на паузе. Reduced motion, ограничение DPR и растровый fallback уже включены.</p></article>
        </section>
      </main>
    </div>
  );
};

export default LogoLab;
