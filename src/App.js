import React, { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Home from './pages/Home';
import Configurator from './pages/Configurator';

const LogoLab = lazy(() => import('./pages/LogoLab'));

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <Suspense fallback={<div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', color: '#4cc9f0', background: '#09090b', fontFamily: 'Inter, sans-serif', fontSize: '12px', letterSpacing: '2px' }}>LOADING LOGO LAB</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/configurator" element={<Configurator />} />
            <Route path="/logo-lab" element={<LogoLab />} />
          </Routes>
        </Suspense>
      </Router>
    </MotionConfig>
  );
};

export default App;