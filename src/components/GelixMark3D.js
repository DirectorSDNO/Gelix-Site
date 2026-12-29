import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createGelixMark } from './gelixMarkGeometry';
import { attachHeroLight, createHeroLightUniforms } from './gelixHeroMaterial';
import { getHeroChoreography } from './heroChoreography';
import LogoMarkReference from '../assets/LogoMarkReference.webp';

const VIEW_ANGLES = {
  front: 0,
  hero: 0.3,
  orbit: 0.68,
  side: 1.3,
};

const easeOutQuart = (value) => 1 - ((1 - value) ** 4);

const GelixMark3D = ({
  mode = 'aura', playing = true, view = 'front', light = 1, introKey = 0, onStats,
  pointerRef = null, onChoreography = null,
}) => {
  const mountRef = useRef(null);
  const settingsRef = useRef({ mode, playing, view, light });
  const statsCallbackRef = useRef(onStats);
  const choreographyCallbackRef = useRef(onChoreography);
  const externalPointerRef = useRef(pointerRef);
  const apiRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  settingsRef.current = { mode, playing, view, light };
  statsCallbackRef.current = onStats;
  choreographyCallbackRef.current = onChoreography;
  externalPointerRef.current = pointerRef;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let active = true;
    let inView = true;
    let contextLost = false;
    let frameId = null;
    let elapsed = 0;
    let lastTime = 0;
    let frames = 0;
    let statsStarted = performance.now();
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (error) {
      setFallback(true);
      statsCallbackRef.current?.({ error: error.message });
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', 'Интерактивный трёхмерный знак Gelix');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60);
    camera.position.set(0, 0.1, 13.6);
    camera.lookAt(0, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.72;
    room.dispose();
    pmrem.dispose();

    const ambient = new THREE.HemisphereLight(0xa7eaff, 0x07101f, 1.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe8fbff, 4.4);
    keyLight.position.set(-4, 5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x087cff, 42, 24, 2);
    rimLight.position.set(4, 1.5, -2.5);
    scene.add(rimLight);

    const flowLight = new THREE.PointLight(0x35f1ff, 34, 22, 2);
    flowLight.position.set(-3, -2, 4);
    scene.add(flowLight);

    const root = new THREE.Group();
    const mark = createGelixMark();
    root.add(mark.group);
    scene.add(root);
    mark.rungs.forEach((rung) => { rung.userData.baseScaleY = rung.scale.y; });

    const heroLightUniforms = createHeroLightUniforms();
    if (settingsRef.current.view === 'hero') {
      mark.strands.forEach((strand) => {
        strand.children[0].material.forEach((material) => attachHeroLight(material, heroLightUniforms));
      });
    }

    const pointer = new THREE.Vector2();
    const smoothPointer = new THREE.Vector2();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const shouldAnimate = () => active && inView && !contextLost && !document.hidden && settingsRef.current.playing && !reducedMotion.matches;

    const resize = () => {
      const { width, height } = mount.getBoundingClientRect();
      if (!width || !height) return;
      const cap = width < 640 ? 1.25 : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const render = (now) => {
      frameId = null;
      if (!active || contextLost) return;

      const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
      lastTime = now;
      if (shouldAnimate()) elapsed += delta;

      const settings = settingsRef.current;
      const animated = shouldAnimate();
      const aura = settings.mode === 'aura';
      const hero = settings.view === 'hero';
      const heroState = hero ? getHeroChoreography(elapsed, {
        mobile: window.innerWidth <= 768,
        reduced: reducedMotion.matches,
      }) : null;
      const intro = hero ? heroState.intro : reducedMotion.matches ? 1 : easeOutQuart(Math.min(elapsed / (aura ? 1 : 1.35), 1));
      const idleTime = reducedMotion.matches ? 0 : elapsed;
      const baseAngle = VIEW_ANGLES[settings.view] ?? 0;

      const externalPointer = externalPointerRef.current?.current;
      if (hero && externalPointer) pointer.set(externalPointer.x, externalPointer.y);
      smoothPointer.lerp(pointer, animated ? 0.055 : 1);
      const idleYaw = hero
        ? Math.sin(idleTime * (Math.PI * 2 / 10)) * 0.087
        : Math.sin(idleTime * (aura ? 0.34 : 0.58)) * (aura ? 0.035 : 0.19);
      const targetYaw = baseAngle + idleYaw + smoothPointer.x * (aura ? 0.07 : 0.16)
        + (hero ? (1 - intro) * (Math.PI / 6) : 0);
      const targetPitch = hero
        ? -smoothPointer.y * 0.04
        : -smoothPointer.y * (aura ? 0.04 : 0.09) + Math.sin(idleTime * 0.31) * (aura ? 0.008 : 0.035);

      root.rotation.y = hero ? targetYaw : animated ? THREE.MathUtils.lerp(root.rotation.y, targetYaw, 0.065) : targetYaw;
      root.rotation.x = hero ? targetPitch : animated ? THREE.MathUtils.lerp(root.rotation.x, targetPitch, 0.065) : targetPitch;
      root.position.y = hero ? 0 : Math.sin(idleTime * 0.68) * (aura ? 0 : 0.075);

      mark.group.scale.setScalar(hero ? 1.04 : 1.04 * (0.82 + intro * 0.18) * (1 + Math.sin(idleTime * 0.72) * (aura ? 0 : 0.004)));
      mark.group.rotation.y = hero ? 0 : (1 - intro) * -0.72;
      mark.group.position.y = hero ? 0 : (1 - intro) * -0.28;

      mark.strands.forEach((strand, index) => {
        strand.rotation.z = hero ? 0 : (1 - intro) * (index === 0 ? -0.12 : 0.12);
      });

      mark.rungs.forEach((rung, index) => {
        const rungIntro = hero ? 1 : easeOutQuart(THREE.MathUtils.clamp((intro - index * 0.1) / 0.8, 0.001, 1));
        rung.scale.set(rungIntro, rung.userData.baseScaleY * rungIntro, rungIntro);
        const pulse = Math.max(0, Math.sin(idleTime * 1.35 - index * 1.05));
        mark.rungMaterials[index].emissiveIntensity = aura ? 0.28 : 0.22 + pulse * 0.62;
      });

      mark.edgeMaterials.forEach((material, index) => {
        material.emissiveIntensity = aura ? 0.34 : 0.28 + Math.max(0, Math.sin(idleTime * 0.9 - index * 1.4)) * 0.55;
      });
      mark.frontMaterials.forEach((material, index) => {
        material.emissiveIntensity = aura ? 0.05 : 0.04 + Math.max(0, Math.sin(idleTime * 0.55 - index)) * 0.055;
      });

      flowLight.position.x = aura ? -3 : Math.sin(idleTime * 0.82) * 4;
      flowLight.position.y = aura ? -1.5 : Math.cos(idleTime * 0.54) * 2.8;
      flowLight.position.z = aura ? 4.5 : 3.5 + Math.cos(idleTime * 0.67) * 1.4;
      flowLight.intensity = aura ? 16 : 42;
      keyLight.intensity = 4.4 * settings.light;
      renderer.toneMappingExposure = 1.08 * settings.light;

      if (heroState) {
        heroLightUniforms.uGelixIntroPosition.value = heroState.introPosition;
        heroLightUniforms.uGelixIntroStrength.value = heroState.introStrength;
        heroLightUniforms.uGelixSignalPosition.value = heroState.signalProgress;
        heroLightUniforms.uGelixSignalStrength.value = heroState.signalStrength;
        heroLightUniforms.uGelixSignalDirection.value = ['ndi', 'st2110'].includes(heroState.routeId) ? -1 : 1;
        choreographyCallbackRef.current?.(heroState);
      }

      renderer.render(scene, camera);
      frames += 1;

      if (now - statsStarted >= 700) {
        statsCallbackRef.current?.({
          fps: Math.round((frames * 1000) / (now - statsStarted)),
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          dpr: renderer.getPixelRatio(),
          animated,
          phase: heroState?.phase,
          route: heroState?.routeId,
        });
        frames = 0;
        statsStarted = now;
      }

      if (shouldAnimate()) frameId = requestAnimationFrame(render);
    };

    const invalidate = () => {
      lastTime = 0;
      if (active && !contextLost && frameId === null) frameId = requestAnimationFrame(render);
    };

    const resetIntro = () => {
      elapsed = 0;
      lastTime = 0;
      invalidate();
    };

    const handlePointerMove = (event) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.set(
        THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1),
        THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1),
      );
    };
    const handlePointerLeave = () => pointer.set(0, 0);
    const handleVisibility = () => invalidate();
    const handleMotionChange = () => invalidate();
    const handleContextLost = (event) => {
      event.preventDefault();
      contextLost = true;
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      choreographyCallbackRef.current?.(getHeroChoreography(0, { reduced: true }));
      setFallback(true);
    };
    const handleContextRestored = () => {
      contextLost = false;
      setFallback(false);
      invalidate();
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotion.addEventListener('change', handleMotionChange);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      invalidate();
    });
    resizeObserver.observe(mount);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      lastTime = 0;
      if (inView) invalidate();
    }, { threshold: 0.02 });
    intersectionObserver.observe(mount);

    apiRef.current = { invalidate, resetIntro };
    resize();
    invalidate();

    return () => {
      active = false;
      apiRef.current = null;
      if (frameId !== null) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotion.removeEventListener('change', handleMotionChange);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    apiRef.current?.invalidate();
  }, [mode, playing, view, light]);

  useEffect(() => {
    apiRef.current?.resetIntro();
  }, [introKey]);

  return (
    <div ref={mountRef} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0 }}>
      {fallback && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'radial-gradient(circle, rgba(76,201,240,.08), transparent 62%)' }}>
          <img src={LogoMarkReference} alt="Статичный знак Gelix" style={{ width: '100%', height: '100%', maxWidth: view === 'hero' ? 'none' : '62%', maxHeight: view === 'hero' ? 'none' : '88%', objectFit: view === 'hero' ? 'fill' : 'contain' }} />
        </div>
      )}
    </div>
  );
};

export default GelixMark3D;
