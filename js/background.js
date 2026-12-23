/**
 * js/background.js
 * A fixed full-screen Three.js scene behind the whole page: floating 3D shapes,
 * drifting particles and a light that follows your mouse. The camera travels down
 * with your scroll, so the background has real depth.
 *
 * Kept light on purpose: low pixel ratio, fewer objects and 30fps on phones, paused when
 * the tab is hidden, and not created at all for "reduce motion" or without WebGL.
 */
import * as THREE from 'three';
import { prefersReducedMotion } from './utils.js';
import { THEME_EVENT, getTheme } from './theme.js';

const SCROLL_DEPTH = 26; // how far (in 3D units) the camera travels from the top to the bottom of the page
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const PALETTE = {
  light: { main: 0x2b6bff, accent: 0x38a8ff },
  dark: { main: 0x4d8dff, accent: 0x5cc0ff },
};

export function initBackground() {
  if (prefersReducedMotion()) return null;
  const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5));
  const canvas = renderer.domElement;
  canvas.id = 'bg3d';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  camera.position.z = 14;

  /* ----- Lights ----- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const mouseLight = new THREE.PointLight(0x5aa2ff, 90, 40, 1.6);
  scene.add(mouseLight);
  const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
  fillLight.position.set(-4, 6, 8);
  scene.add(fillLight);

  /* ----- Floating shapes spread along the whole page ----- */
  const geometries = [
    new THREE.IcosahedronGeometry(1.25, 0),
    new THREE.OctahedronGeometry(1.15, 0),
    new THREE.TorusKnotGeometry(0.75, 0.26, mobile ? 48 : 96, mobile ? 8 : 12),
    new THREE.TorusGeometry(1.0, 0.34, 12, mobile ? 20 : 36),
    new THREE.DodecahedronGeometry(1.05, 0),
  ];
  const solidMaterial = new THREE.MeshStandardMaterial({ color: PALETTE.light.main, metalness: 0.55, roughness: 0.25, flatShading: true, transparent: true, opacity: 0.88 });
  const wireMaterial = new THREE.MeshBasicMaterial({ color: PALETTE.light.main, wireframe: true, transparent: true, opacity: 0.4 });

  const shapeCount = mobile ? 6 : 12;
  const shapes = [];
  for (let i = 0; i < shapeCount; i += 1) {
    const mesh = new THREE.Mesh(geometries[i % geometries.length], i % 3 === 0 ? solidMaterial : wireMaterial);
    const side = i % 2 === 0 ? 1 : -1;
    const baseY = 3 - (i / shapeCount) * (SCROLL_DEPTH + 4);
    mesh.position.set(side * ((mobile ? 2.6 : 5.5) + Math.random() * (mobile ? 1.5 : 4)), baseY, -7 + Math.random() * 8);
    mesh.scale.setScalar(mobile ? 0.7 : 0.8 + Math.random() * 0.9);
    mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    scene.add(mesh);
    shapes.push({ mesh, baseY, spin: 0.15 + Math.random() * 0.35, phase: Math.random() * 6.28, bob: 0.25 + Math.random() * 0.4 });
  }

  /* ----- Particles ----- */
  const particleCount = mobile ? 140 : 420;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = 6 - Math.random() * (SCROLL_DEPTH + 12);
    positions[i * 3 + 2] = -10 + Math.random() * 16;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMaterial = new THREE.PointsMaterial({ color: PALETTE.light.accent, size: mobile ? 0.07 : 0.06, transparent: true, opacity: 0.75, sizeAttenuation: true, depthWrite: false });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  /* ----- Theme colours ----- */
  const applyTheme = () => {
    const colors = PALETTE[getTheme()] || PALETTE.light;
    solidMaterial.color.setHex(colors.main);
    wireMaterial.color.setHex(colors.main);
    particleMaterial.color.setHex(colors.accent);
    wireMaterial.opacity = getTheme() === 'dark' ? 0.32 : 0.4;
  };
  applyTheme();
  window.addEventListener(THEME_EVENT, applyTheme);

  /* ----- State ----- */
  const mouse = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0, scroll: 0 };
  let rafId = 0;
  let lastFrame = 0;
  let elapsed = 0;

  const onPointerMove = (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  if (!mobile) window.addEventListener('pointermove', onPointerMove, { passive: true });

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();

  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    if (mobile && now - lastFrame < 33) return; // ~30fps on phones
    const delta = clamp((now - lastFrame) / 1000, 0, 0.1);
    lastFrame = now;
    elapsed += delta;

    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = clamp(window.scrollY / scrollable, 0, 1);
    const ease = 1 - Math.pow(0.02, delta);
    smooth.scroll += (progress - smooth.scroll) * ease;
    smooth.x += (mouse.x - smooth.x) * ease;
    smooth.y += (mouse.y - smooth.y) * ease;

    // The camera descends with the scroll and leans toward the mouse
    camera.position.y = -smooth.scroll * SCROLL_DEPTH + smooth.y * 0.8;
    camera.position.x = smooth.x * 1.4;
    camera.lookAt(smooth.x * 0.4, -smooth.scroll * SCROLL_DEPTH, 0);

    mouseLight.position.set(smooth.x * 9, camera.position.y + smooth.y * 6, 7);

    shapes.forEach((shape) => {
      shape.mesh.rotation.x += delta * shape.spin;
      shape.mesh.rotation.y += delta * shape.spin * 1.3;
      shape.mesh.position.y = shape.baseY + Math.sin(elapsed * 0.6 + shape.phase) * shape.bob;
    });

    particles.rotation.y = elapsed * 0.02 + smooth.x * 0.12;
    particles.position.y = Math.sin(elapsed * 0.2) * 0.3;

    renderer.render(scene, camera);
  }

  const start = () => {
    if (rafId) return;
    lastFrame = performance.now();
    rafId = window.requestAnimationFrame(frame);
  };
  const stop = () => {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();

  // Fade the background in (CSS: #bg3d.is-ready)
  window.requestAnimationFrame(() => canvas.classList.add('is-ready'));

  return {
    destroy() {
      stop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      window.removeEventListener(THEME_EVENT, applyTheme);
      geometries.forEach((geometry) => geometry.dispose());
      particleGeometry.dispose();
      [solidMaterial, wireMaterial, particleMaterial].forEach((material) => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
