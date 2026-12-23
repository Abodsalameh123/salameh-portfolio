/**
 * js/robot.js
 * The friendly 3D robot, built from simple Three.js shapes (no 3D model files,
 * nothing to download besides Three.js itself).
 *
 * Usage:   const robot = createRobot(containerElement, { welcome: true });
 *          robot.welcome();  // wave hello again
 *          robot.destroy();  // free all memory and the WebGL context
 *
 * Performance & accessibility built in:
 *  - Pauses when the tab is hidden or the robot is scrolled out of view
 *  - Lower pixel ratio, fewer polygons and 30fps cap on phones/tablets
 *  - prefers-reduced-motion: renders a calm static pose (no loop)
 *  - If WebGL is unavailable, an illustration is shown instead
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { prefersReducedMotion, showRobotFallback } from './utils.js';

const BASE_DISTANCE = 8.8; // how far the camera sits from the robot
const WAVE = { delay: 0.85, up: 0.55, hold: 2.1, down: 0.65 }; // seconds

/* ---------- Small helpers ---------- */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (from, to, amount) => from + (to - from) * amount;
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(window.WebGLRenderingContext && gl);
  } catch {
    return false;
  }
}

/** A soft round glow texture used behind the eyes, antenna and thruster. */
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(110, 190, 255, 0.95)');
  gradient.addColorStop(0.35, 'rgba(70, 150, 255, 0.35)');
  gradient.addColorStop(1, 'rgba(60, 130, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ====================================================================== */
/* Building the robot                                                      */
/* ====================================================================== */
function buildRobot({ isMobile, glowTexture }) {
  const segments = isMobile ? 3 : 6; // rounding smoothness of boxes
  const round = isMobile ? 16 : 32; // smoothness of spheres/cylinders

  const materials = {
    shell: new THREE.MeshStandardMaterial({ color: 0xf6f9ff, metalness: 0.12, roughness: 0.26 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xc8d2e4, metalness: 0.9, roughness: 0.28 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0b1226, metalness: 0.65, roughness: 0.16 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2f6bff, metalness: 0.35, roughness: 0.3, emissive: 0x1d4ed8, emissiveIntensity: 0.35 }),
    glow: new THREE.MeshBasicMaterial({ color: 0x7fd0ff }),
    glowSoft: new THREE.MeshBasicMaterial({ color: 0x4da3ff }),
  };

  const glowSprite = (parent, x, y, z, size, opacity) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, transparent: true, depthWrite: false, opacity }));
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    parent.add(sprite);
    return sprite;
  };

  const add = (parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  };

  const root = new THREE.Group();

  /* ----- Torso ----- */
  const torso = new THREE.Group();
  torso.position.y = -1.3;
  root.add(torso);
  add(torso, new RoundedBoxGeometry(1.5, 1.3, 1.0, segments, 0.45), materials.shell);
  add(torso, new RoundedBoxGeometry(1.56, 0.08, 1.06, segments, 0.04), materials.blue, [0, -0.32, 0]); // blue belt
  add(torso, new RoundedBoxGeometry(0.8, 0.46, 0.08, segments, 0.14), materials.dark, [0, 0.12, 0.5]); // chest panel
  add(torso, new THREE.CylinderGeometry(0.1, 0.1, 0.05, round), materials.glow, [0, 0.12, 0.55], [Math.PI / 2, 0, 0]); // chest light
  add(torso, new THREE.TorusGeometry(0.17, 0.018, 8, round), materials.blue, [0, 0.12, 0.54]);
  add(torso, new THREE.CylinderGeometry(0.38, 0.22, 0.22, round), materials.silver, [0, -0.78, 0]); // thruster
  const thrusterGlow = glowSprite(torso, 0, -1.05, 0, 1.5, 0.75);
  thrusterGlow.scale.set(1.7, 0.9, 1);
  add(torso, new THREE.TorusGeometry(0.42, 0.06, 10, round), materials.silver, [0, 0.66, 0], [Math.PI / 2, 0, 0]); // collar

  /* ----- Neck ----- */
  add(root, new THREE.CylinderGeometry(0.22, 0.28, 0.3, round), materials.dark, [0, -0.5, 0]);

  /* ----- Head ----- */
  const head = new THREE.Group();
  head.position.y = 0.55;
  root.add(head);
  add(head, new RoundedBoxGeometry(2.1, 1.6, 1.5, segments, 0.55), materials.shell);
  add(head, new RoundedBoxGeometry(1.7, 1.05, 0.2, segments, 0.36), materials.dark, [0, 0.02, 0.72]); // visor

  // Face: eyes and a small smile. This group moves slightly to "look" at the cursor.
  const face = new THREE.Group();
  face.position.set(0, 0.04, 0.82);
  head.add(face);
  const eyes = new THREE.Group();
  face.add(eyes);
  [-0.42, 0.42].forEach((x) => {
    add(eyes, new THREE.CapsuleGeometry(0.1, 0.2, 4, 12), materials.glow, [x, 0.06, 0], [0, 0, 0], [1, 1, 0.35]);
    glowSprite(eyes, x, 0.06, -0.02, 0.95, 0.55);
  });
  add(face, new THREE.TorusGeometry(0.2, 0.022, 8, 24, Math.PI), materials.glowSoft, [0, -0.2, 0], [0, 0, Math.PI]);

  // Ear pods
  [-1, 1].forEach((side) => {
    add(head, new THREE.CylinderGeometry(0.34, 0.34, 0.24, round), materials.silver, [side * 1.1, 0, 0], [0, 0, Math.PI / 2]);
    add(head, new THREE.CylinderGeometry(0.21, 0.21, 0.27, round), materials.blue, [side * 1.1, 0, 0], [0, 0, Math.PI / 2]);
  });

  // Antenna
  add(head, new THREE.CylinderGeometry(0.035, 0.035, 0.4, 12), materials.silver, [0, 1.0, 0]);
  const antennaTip = add(head, new THREE.SphereGeometry(0.1, round, round), materials.glow, [0, 1.27, 0]);
  const antennaGlow = glowSprite(head, 0, 1.27, 0, 0.8, 0.7);

  /* ----- Arms (pivot at the shoulder so they can swing) ----- */
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.97, -0.92, 0);
    root.add(pivot);
    add(pivot, new THREE.SphereGeometry(0.22, round, round), materials.silver);
    add(pivot, new THREE.CapsuleGeometry(0.16, 0.5, 4, round), materials.shell, [0, -0.52, 0]);
    add(pivot, new THREE.TorusGeometry(0.17, 0.03, 8, round), materials.blue, [0, -0.86, 0], [Math.PI / 2, 0, 0]);
    add(pivot, new THREE.SphereGeometry(0.19, round, round), materials.silver, [0, -1.05, 0]);
    pivot.rotation.z = side * 0.12; // hangs slightly away from the body
    return pivot;
  };
  const armLeft = makeArm(-1); // screen-left
  const armRight = makeArm(1); // screen-right: this arm waves

  return { root, head, face, eyes, antennaTip, antennaGlow, thrusterGlow, armLeft, armRight };
}

/* ====================================================================== */
/* Public API                                                              */
/* ====================================================================== */
export function createRobot(container, options = {}) {
  const { welcome = false } = options;
  const reducedMotion = prefersReducedMotion();
  const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

  if (!isWebGLAvailable()) {
    showRobotFallback(container);
    return null;
  }

  /* ----- Renderer ----- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'low-power' });
  } catch {
    showRobotFallback(container);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  /* ----- Scene, camera, lights ----- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const lookTarget = new THREE.Vector3(0, -0.3, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment; // soft studio reflections make the metal look real

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(-3, 4, 6);
  const rimLight = new THREE.DirectionalLight(0x6aa6ff, 1.6);
  rimLight.position.set(4, 2, -4);
  scene.add(keyLight, rimLight);

  const glowTexture = createGlowTexture();
  const robot = buildRobot({ isMobile, glowTexture });
  scene.add(robot.root);

  /* ----- State ----- */
  const pointer = { x: 0, y: 0 }; // -1..1 (target)
  const look = { x: 0, y: 0 }; // smoothed
  let elapsed = 0; // robot's own clock (excludes paused time)
  let welcomeStartedAt = welcome ? -1 : null; // -1 = "start on first frame"
  let nextBlinkAt = 2.5;
  let blinkStartedAt = -10;
  let rafId = 0;
  let lastFrameTime = 0;
  let inView = true;
  let destroyed = false;
  let externalPaused = false; // lets js/companion.js pause the robot while it is hidden

  // Scroll-driven motion, set from outside (js/companion.js): the robot leans, turns and
  // flares its thruster with the scrolling. Values are smoothed inside update().
  const motion = { v: 0, h: 0, face: 0, vS: 0, hS: 0, faceS: 0 };

  const animated = !reducedMotion;

  /* ----- Sizing ----- */
  function resize() {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the whole robot visible even in tall/narrow containers
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = Math.max(BASE_DISTANCE, 3.6 / (2 * Math.tan(halfFov) * camera.aspect));
    camera.position.set(0, -0.1, distance);
    camera.lookAt(lookTarget);
    camera.updateProjectionMatrix();
    if (!animated) renderOnce();
  }

  /* ----- Animation ----- */
  function waveWeight(seconds) {
    if (seconds < WAVE.delay) return 0;
    const x = seconds - WAVE.delay;
    if (x < WAVE.up) return easeInOut(x / WAVE.up);
    if (x < WAVE.up + WAVE.hold) return 1;
    const y = x - WAVE.up - WAVE.hold;
    return y < WAVE.down ? 1 - easeInOut(y / WAVE.down) : 0;
  }

  function update(delta) {
    elapsed += delta;
    const t = elapsed;
    const { root, head, face, eyes, antennaTip, antennaGlow, thrusterGlow, armLeft, armRight } = robot;

    // Smooth follow of the cursor
    look.x = lerp(look.x, pointer.x, 1 - Math.pow(0.001, delta));
    look.y = lerp(look.y, pointer.y, 1 - Math.pow(0.001, delta));

    // Entrance: rise, grow and turn to face the viewer
    const entrance = easeOutBack(clamp(t / 1.15, 0, 1));
    root.scale.setScalar(0.55 + 0.45 * entrance);
    const settle = 1 - clamp(t / 1.15, 0, 1);

    // Smooth the scroll-driven values
    const ease = 1 - Math.pow(0.002, delta);
    motion.vS = lerp(motion.vS, motion.v, ease);
    motion.hS = lerp(motion.hS, motion.h, ease);
    motion.faceS = lerp(motion.faceS, motion.face, ease);
    const speed = Math.abs(motion.vS);

    // Gentle floating + body turn (+ lean into the direction of travel)
    root.position.y = Math.sin(t * 1.3) * 0.1 - settle * 0.9 - motion.vS * 0.12;
    root.rotation.y = look.x * 0.18 + settle * -0.9 + Math.sin(t * 0.5) * 0.04 + motion.faceS * 0.4 + motion.hS * 0.35;
    root.rotation.z = -motion.hS * 0.2;

    // Welcome wave
    if (welcomeStartedAt === -1) welcomeStartedAt = t;
    const waveWeightNow = welcomeStartedAt === null ? 0 : waveWeight(t - welcomeStartedAt);
    const waveTime = welcomeStartedAt === null ? 0 : t - welcomeStartedAt;

    // Head follows the cursor, with a subtle idle sway
    head.rotation.y = look.x * 0.5 + Math.sin(t * 0.6) * 0.07;
    head.rotation.x = -look.y * 0.25 + Math.sin(t * 0.8) * 0.02 + waveWeightNow * 0.08 + motion.vS * 0.3;
    head.rotation.z = Math.sin(t * 0.45) * 0.025 + waveWeightNow * Math.sin(waveTime * 5) * 0.03;

    // Eyes glance toward the cursor
    face.position.x = look.x * 0.09;
    face.position.y = 0.04 + look.y * 0.05;

    // Blinking
    if (t > nextBlinkAt) {
      blinkStartedAt = t;
      nextBlinkAt = t + 2.5 + Math.random() * 3;
    }
    const blinkProgress = (t - blinkStartedAt) / 0.16;
    eyes.scale.y = blinkProgress >= 0 && blinkProgress <= 1 ? 1 - 0.9 * Math.sin(blinkProgress * Math.PI) : 1;

    // Antenna & thruster glow pulse
    const pulse = 1 + Math.sin(t * 3) * 0.12;
    antennaTip.scale.setScalar(pulse);
    antennaGlow.scale.setScalar(0.8 * pulse);
    thrusterGlow.material.opacity = clamp(0.65 + Math.sin(t * 2.2) * 0.12 + speed * 0.3, 0, 1);
    thrusterGlow.scale.set(1.7, 0.9 + speed * 1.3, 1);

    // Arms: idle sway, and the right arm waves hello
    armLeft.rotation.z = -0.12 - Math.sin(t * 1.1) * 0.03 - speed * 0.5;
    const restRight = 0.12 + Math.sin(t * 1.1 + 1) * 0.03 + speed * 0.5;
    const wavePose = 2.45 + Math.sin(waveTime * 9) * 0.2 * waveWeightNow;
    armRight.rotation.z = lerp(restRight, wavePose, waveWeightNow);
  }

  function renderOnce() {
    // Calm static pose for reduced motion: finished entrance, looking straight ahead.
    elapsed = 2;
    pointer.x = pointer.y = look.x = look.y = 0;
    update(0.0001);
    renderer.render(scene, camera);
  }

  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    const minFrameTime = isMobile ? 33 : 0; // ~30fps on phones to save battery
    if (now - lastFrameTime < minFrameTime) return;
    const delta = clamp((now - lastFrameTime) / 1000, 0, 0.1);
    lastFrameTime = now;
    update(delta);
    renderer.render(scene, camera);
  }

  function start() {
    if (rafId || destroyed || !animated) return;
    lastFrameTime = performance.now();
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  const syncRunning = () => (inView && !document.hidden && !externalPaused ? start() : stop());

  /* ----- Listeners ----- */
  const onPointerMove = (event) => {
    pointer.x = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    pointer.y = clamp(-((event.clientY / window.innerHeight) * 2 - 1), -1, 1);
  };
  if (animated) window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', syncRunning);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      syncRunning();
    },
    { threshold: 0.01 },
  );
  visibilityObserver.observe(container);

  resize();
  if (animated) start();
  else renderOnce();

  /* ----- Controller ----- */
  return {
    /** Scroll-driven pose: vertical speed (-1..1), horizontal speed (-1..1), facing (-1 left .. 1 right). */
    setMotion(vertical = 0, horizontal = 0, facing = 0) {
      motion.v = clamp(vertical, -1, 1);
      motion.h = clamp(horizontal, -1, 1);
      motion.face = clamp(facing, -1, 1);
    },
    /** Pause/resume rendering from outside (e.g. while the companion is hidden). */
    setActive(active) {
      externalPaused = !active;
      syncRunning();
    },
    /** Wave hello (again). */
    welcome() {
      if (animated) welcomeStartedAt = elapsed;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', syncRunning);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
        list.forEach((material) => material.dispose());
      });
      glowTexture.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
