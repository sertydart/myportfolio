/* BlackEagle — front-end */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EAGLE_OUTLINE } from './eagle-outline.js';

const { gsap, ScrollTrigger, Lenis } = window;

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;

/* ================= theme ================= */
const themeBtn = document.querySelector('#themeBtn');
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
  themeBtn.setAttribute('aria-label', t === 'dark' ? 'Светлая тема' : 'Тёмная тема');
  try { localStorage.setItem('be-theme', t); } catch (e) {}
}
setTheme(document.documentElement.dataset.theme || 'light');
themeBtn.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

/* ================= smooth scroll ================= */
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: !reduceMotion });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* ================= textures ================= */
function screenTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1024, 640);
  g.addColorStop(0, '#101216'); g.addColorStop(0.55, '#0a0b0e'); g.addColorStop(1, '#14161a');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 640);
  const glow = x.createRadialGradient(760, 120, 20, 760, 120, 520);
  glow.addColorStop(0, 'rgba(138,180,255,.26)'); glow.addColorStop(1, 'rgba(138,180,255,0)');
  x.fillStyle = glow; x.fillRect(0, 0, 1024, 640);
  x.fillStyle = '#8b93a0'; x.font = '600 19px -apple-system, Segoe UI, Arial';
  x.fillText('BLACKEAGLE', 72, 112);
  x.fillStyle = '#f0f2f5'; x.font = '700 78px -apple-system, Segoe UI, Arial';
  x.fillText('Сайты, которые', 72, 262);
  x.fillText('приводят к заявке', 72, 348);
  x.fillStyle = '#9aa2ae'; x.font = '400 23px -apple-system, Segoe UI, Arial';
  x.fillText('Лендинги · Telegram-боты · Инфографика', 72, 408);
  x.fillStyle = '#f2f3f5';
  x.beginPath();
  if (x.roundRect) x.roundRect(72, 456, 224, 52, 26); else x.rect(72, 456, 224, 52);
  x.fill();
  x.fillStyle = '#0b0b0d'; x.font = '600 19px -apple-system, Segoe UI, Arial';
  x.fillText('Обсудить проект', 95, 488);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 256, 10, 256, 256, 250);
  g.addColorStop(0, 'rgba(0,0,0,.75)');
  g.addColorStop(0.45, 'rgba(0,0,0,.32)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

function grilleTexture() {
  const c = document.createElement('canvas');
  c.width = 48; c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 48, 128);
  x.fillStyle = 'rgba(255,255,255,.11)';
  for (let r = 0; r < 16; r++) {
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.arc(6 + k * 9, 6 + r * 7.6, 1.5, 0, Math.PI * 2);
      x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ================= hero: MacBook ================= */
const canvas = document.querySelector('#laptopCanvas');
const heroProgress = { target: 0, value: 0 };

function buildLaptop(scene) {
  const laptop = new THREE.Group();

  const alu = new THREE.MeshPhysicalMaterial({
    color: 0x0a0b0e, metalness: 0.12, roughness: 0.6,
    clearcoat: 0.3, clearcoatRoughness: 0.6, specularIntensity: 0.15,
    envMapIntensity: 0.35,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0c0d10, metalness: 0.05, roughness: 0.75, envMapIntensity: 0.25,
  });
  const black = new THREE.MeshPhysicalMaterial({
    color: 0x050506, metalness: 0.1, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2,
  });
  const keyMat = new THREE.MeshPhysicalMaterial({ color: 0x0e0f12, metalness: 0.15, roughness: 0.55 });

  // base
  const base = new THREE.Mesh(new RoundedBoxGeometry(3.16, 0.1, 2.2, 4, 0.045), alu);
  base.position.y = 0.05;
  laptop.add(base);

  // recessed deck
  const deck = new THREE.Mesh(new RoundedBoxGeometry(3.04, 0.014, 2.08, 3, 0.03), deckMat);
  deck.position.y = 0.104;
  laptop.add(deck);

  // keyboard well
  const well = new THREE.Mesh(new RoundedBoxGeometry(2.86, 0.008, 1.0, 2, 0.018), black);
  well.position.set(0, 0.109, -0.56);
  laptop.add(well);

  // keycaps
  const cols = 13, rows = 5, gx = 0.212, gz = 0.168;
  const keyGeo = new RoundedBoxGeometry(0.185, 0.016, 0.135, 2, 0.012);
  const spots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c >= 3 && c <= 8) continue; // place for spacebar
      spots.push([(c - (cols - 1) / 2) * gx, -0.56 + (r - (rows - 1) / 2) * gz]);
    }
  }
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, spots.length + 1);
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z], i) => {
    m4.makeTranslation(x, 0.119, z);
    keys.setMatrixAt(i, m4);
  });
  m4.makeTranslation(0, 0.119, -0.56 + 2 * gz);
  keys.setMatrixAt(spots.length, m4);
  laptop.add(keys);

  // spacebar sits above the rest
  const space = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.016, 0.135, 2, 0.012), keyMat);
  space.position.set(0, 0.119, -0.56 + 2 * gz);
  laptop.add(space);
  keys.count = spots.length;

  // speaker grilles
  const grilleMat = new THREE.MeshStandardMaterial({
    map: grilleTexture(), transparent: true, roughness: 0.8, metalness: 0.2, depthWrite: false,
  });
  [-1.34, 1.34].forEach((x) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.72), grilleMat);
    g.rotation.x = -Math.PI / 2;
    g.position.set(x, 0.112, -0.56);
    laptop.add(g);
  });

  // trackpad glass
  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.006, 0.66, 3, 0.02),
    new THREE.MeshPhysicalMaterial({ color: 0x07080b, metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 }));
  pad.position.set(0, 0.112, 0.6);
  laptop.add(pad);

  // hinge
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.88, 24), alu);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.108, -1.09);
  laptop.add(hinge);

  // display
  const lid = new THREE.Group();
  lid.position.set(0, 0.108, -1.09);
  laptop.add(lid);

  const shell = new THREE.Mesh(new RoundedBoxGeometry(3.16, 2.06, 0.058, 4, 0.032), alu);
  shell.position.y = 1.03;
  lid.add(shell);

  const glass = new THREE.Mesh(new RoundedBoxGeometry(3.06, 1.96, 0.014, 3, 0.026), black);
  glass.position.set(0, 1.03, 0.026);
  lid.add(glass);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.88, 1.72),
    new THREE.MeshBasicMaterial({ map: screenTexture(), toneMapped: false })
  );
  screen.position.set(0, 1.05, 0.034);
  lid.add(screen);

  const notch = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.085, 0.01, 2, 0.012), black);
  notch.position.set(0, 1.868, 0.036);
  lid.add(notch);

  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.013, 16),
    new THREE.MeshBasicMaterial({ color: 0x14161a, toneMapped: false }));
  cam.position.set(0, 1.874, 0.043);
  lid.add(cam);

  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.135, 32),
    new THREE.MeshStandardMaterial({ color: 0x22252a, metalness: 0.6, roughness: 0.5 }));
  logo.position.set(0, 1.03, -0.031);
  logo.rotation.y = Math.PI;
  lid.add(logo);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 6.2),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.02, 0.15);
  scene.add(shadow);

  scene.add(laptop);
  return { laptop, lid, screenMat: screen.material };
}

function initHero() {
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }
  const mobile = innerWidth < 860;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(mobile ? 40 : 32, 1, 0.1, 80);
  // на телефоне экран узкий: отодвигаем камеру, иначе ноутбук не влезает по ширине
  const camZ = mobile ? 13.5 : 9.2;
  const camZEnd = mobile ? 7 : 3.6;
  camera.position.set(0, mobile ? 2.4 : 1.75, camZ);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  scene.add(new THREE.HemisphereLight(0xaab6cc, 0x050505, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(2.6, 4.4, 3.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb9ff, 1.5);
  rim.position.set(-3.4, 2.2, -2.6); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(0, 1.6, 4.4); scene.add(fill);

  const { laptop, lid, screenMat } = buildLaptop(scene);

  const closed = Math.PI / 2 - 0.5;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = r.width || innerWidth, h = r.height || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 860 ? 40 : 32;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const smooth = THREE.MathUtils.smoothstep;
  function apply(p) {
    const open = smooth(p, 0.04, 0.56);
    lid.rotation.x = closed + (0.02 - closed) * open;
    const zoom = smooth(p, 0.26, 0.72);
    camera.position.z = camZ + (camZEnd - camZ) * zoom;
    camera.position.y = (mobile ? 2.4 : 1.75) + ((mobile ? 1.2 : 1.36) - (mobile ? 2.4 : 1.75)) * zoom;
    laptop.rotation.y = -0.17 * (1 - open);
    laptop.position.y = -0.04 + 0.04 * open;
    camera.lookAt(0, 0.95 + 0.3 * zoom, 0.05);
  }
  apply(reduceMotion ? 1 : 0);

  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) renderer.setAnimationLoop(loop);
    else renderer.setAnimationLoop(null);
  }, { rootMargin: '120px' }).observe(canvas);

  let last = 0;
  function loop(t) {
    if (!visible) return;
    if (t - last < 1000 / 45) return;
    last = t;
    const d = reduceMotion ? 1 : 0.1;
    heroProgress.value += (heroProgress.target - heroProgress.value) * d;
    apply(reduceMotion ? 1 : heroProgress.value);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(loop);
  return screenMat;
}

const screenMat = initHero();

/* ================= 3D eagle ================= */
function initEagle() {
  const el = document.querySelector('#eagleCanvas');
  if (!el) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true });
  } catch (e) {
    el.style.display = 'none';
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0.2, 7);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x0a0a0c, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb9ff, 2.2);
  rim.position.set(-4, 1.5, -3); scene.add(rim);

  const s = 0.032;
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x4c535c, metalness: 0.95, roughness: 0.26,
    clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 1.2,
  });
  const group = new THREE.Group();
  const art = new THREE.Group();
  group.add(art);

  const toV = ([x, y]) => new THREE.Vector2(x * s, y * s);
  const shape = new THREE.Shape(EAGLE_OUTLINE.outer.map(toV));
  // дырки логотипа слишком мелкие для триангуляции при экструзии — не режем их
  // EAGLE_OUTLINE.holes.forEach((h) => shape.holes.push(new THREE.Path(h.map(toV))));

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34, bevelEnabled: true, bevelThickness: 0.02,
    bevelSize: 0.014, bevelSegments: 2, curveSegments: 2,
  });
  geo.translate(0, 0, -0.17);
  art.add(new THREE.Mesh(geo, mat));

  const bbox = new THREE.Box3().setFromObject(art);
  const center = bbox.getCenter(new THREE.Vector3());
  art.position.set(-center.x, -center.y, 0);
  scene.add(group);

  function resize() {
    const r = el.getBoundingClientRect();
    const w = r.width || 320, h = r.height || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  let visible = false;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { rootMargin: '120px' }).observe(el);

  let last = 0;
  function loop(t) {
    if (!visible) return;
    const dt = Math.min(t - last, 50);
    last = t;
    group.rotation.y += reduceMotion ? 0 : dt * 0.00042;
    group.rotation.x = 0.08 + Math.sin(t * 0.0009) * 0.05;
    group.position.y = Math.sin(t * 0.0011) * 0.06;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(loop);
}

initEagle();

/* ================= hero scroll timeline ================= */
if (!reduceMotion) {
  ScrollTrigger.create({
    trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (self) => { heroProgress.target = self.progress; },
  });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.9 },
  })
    .to('.hero__title', { yPercent: -14, opacity: 0.18, ease: 'none', duration: 0.7 }, 0)
    .to('.hero__copy, .hero__hint', { opacity: 0, y: -14, ease: 'none', duration: 0.32 }, 0);

  // экран гаснет раньше, чем появляется его HTML-копия — иначе текст двоится
  if (screenMat) {
    tl.to(screenMat.color, { r: 0, g: 0, b: 0, ease: 'none', duration: 0.16 }, 0.26);
  }

  tl.fromTo('.screen-expand',
      { scale: 0.42, opacity: 0 },
      { scale: 1, opacity: 1, ease: 'power1.inOut', duration: 0.42 }, 0.44)
    .to('#laptopCanvas', { opacity: 0, ease: 'power1.inOut', duration: 0.34 }, 0.66)
    .to('.screen-expand .screen-ui', { borderRadius: 0, ease: 'none', duration: 0.12 }, 0.88)
    // гасим панель до того, как hero начнёт уезжать вверх — иначе текст режется краем экрана
    .to('.screen-expand', { opacity: 0, ease: 'power1.in', duration: 0.1 }, 0.9);
} else {
  document.querySelector('.screen-expand').style.display = 'none';
}

/* ================= nav state ================= */
const nav = document.querySelector('#nav');
const services = document.querySelector('#services');
const menu = document.querySelector('#mobileMenu');
const burger = document.querySelector('.nav__burger');
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('scrolled', scroll > 24);
  nav.classList.toggle('light', scroll > services.offsetTop - 84);
});

function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  menu.setAttribute('aria-hidden', String(!open));
  if (open) lenis.stop(); else lenis.start();
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

/* ================= reveal ================= */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ================= services: 3D wall tilt ================= */
const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion;
document.querySelectorAll('.svc').forEach((card) => {
  if (canTilt) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - py) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 12).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }
  const open = () => openModal(SERVICES[card.dataset.service]);
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

/* ================= modal ================= */
const modal = document.querySelector('#modal');
const mEyebrow = document.querySelector('#modalEyebrow');
const mTitle = document.querySelector('#modalTitle');
const mBody = document.querySelector('#modalBody');
let lastFocus = null;

function openModal(data) {
  if (!data) return;
  lastFocus = document.activeElement;
  mEyebrow.textContent = data.eyebrow || '';
  mTitle.textContent = data.title;
  mBody.innerHTML = data.html;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  lenis.stop();
  modal.querySelector('.modal__close').focus();
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  lenis.start();
  if (lastFocus) lastFocus.focus();
}

modal.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) closeModal();
  if (e.target.closest('[data-go]')) {
    setTimeout(() => document.querySelector('#contacts').scrollIntoView({ behavior: 'smooth' }), 60);
  }
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Tab' && !modal.hidden) {
    const f = [...modal.querySelectorAll('button,a[href]')].filter((el) => el.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ================= content ================= */
const SERVICES = {
  bots: {
    eyebrow: 'Услуга 01',
    title: 'Telegram-боты',
    html: `
      <p>Бот, который принимает заявки, продаёт и напоминает — пока вы занимаетесь делом. Без менеджера, без выходных.</p>
      <h4>Что делает</h4>
      <ul><li>Приём заявок</li><li>Каталог</li><li>Оплата</li><li>Рассылки</li><li>Напоминания</li></ul>
      <h4>Этапы</h4>
      <ol><li>Бриф и сценарий: разбираем путь клиента и точки потерь.</li>
      <li>Прототип: экраны и логика, согласуем до кода.</li>
      <li>Разработка: бот, платежи, CRM или Google Sheets.</li>
      <li>Запуск: тесты, инструкция, поддержка.</li></ol>
      <p>Срок: от 5 дней. Стоимость: от 25 000 ₽.</p>`,
  },
  infographics: {
    eyebrow: 'Услуга 02',
    title: 'Инфографика',
    html: `
      <p>Превращаю сложные данные в понятную историю: отчёт, который читают, а не пролистывают.</p>
      <h4>Что делаю</h4>
      <ul><li>Дашборды</li><li>Отчёты</li><li>Схемы</li><li>Презентации</li></ul>
      <h4>Этапы</h4>
      <ol><li>Сбор и структура данных.</li><li>Визуальная концепция и палитра.</li>
      <li>Отрисовка всех экранов.</li><li>Подготовка под печать и веб.</li></ol>
      <p>Срок: от 3 дней. Стоимость: от 12 000 ₽.</p>`,
  },
  landing: {
    eyebrow: 'Услуга 03',
    title: 'Лендинг-сайты',
    html: `
      <p>Не шаблон, а страница с характером: понятная структура, живая графика и один главный путь — к заявке.</p>
      <h4>Что входит</h4>
      <ul><li>Структура</li><li>Дизайн</li><li>Анимации</li><li>Адаптив</li><li>Аналитика</li></ul>
      <h4>Этапы</h4>
      <ol><li>Анализ и структура: оффер, блоки, сценарий.</li>
      <li>Дизайн: сетка, типографика, движение.</li><li>Вёрстка и анимации, адаптив под мобильные.</li>
      <li>Запуск: домен, аналитика, формы.</li></ol>
      <p>Срок: от 7 дней. Стоимость: от 40 000 ₽.</p>`,
  },
  posters: {
    eyebrow: 'Услуга 04',
    title: 'Постеры и графика',
    html: `
      <p>Афиши, обложки и серии плакатов — визуальный язык, который запоминают.</p>
      <h4>Что делаю</h4>
      <ul><li>Афиши</li><li>Обложки</li><li>Серии плакатов</li><li>Соцсети</li></ul>
      <h4>Этапы</h4>
      <ol><li>Идея и референсы.</li><li>Композиция и типографика.</li>
      <li>Отрисовка и варианты.</li><li>Подготовка к печати.</li></ol>
      <p>Срок: от 2 дней. Стоимость: от 5 000 ₽.</p>`,
  },
};

const CASES = {
  union: {
    eyebrow: 'Кейс · лендинг',
    title: 'Union Drive',
    html: `<p><b>Задача:</b> компания возит автомобили из Китая и продавала через переписки — не было сайта, где видно выбор и условия.</p>
      <p><b>Что сделал:</b> тёмный лендинг с крупной типографикой и авто на первом экране, блоки подбора, каталога и заявки.</p>
      <p><b>Результат:</b> посетитель сразу понимает, что делают, и оставляет заявку на подбор.</p>`,
  },
  komlevo: {
    eyebrow: 'Кейс · лендинг',
    title: 'Эко-вилладж «Комлево»',
    html: `<p><b>Задача:</b> загородному отелю нужна была страница, которая продаёт ощущение места, а не список услуг.</p>
      <p><b>Что сделал:</b> лендинг с видео-фоном, спокойной типографикой и кнопкой брони на первом экране.</p>
      <p><b>Результат:</b> бронь и заявки приходят прямо с телефона, без звонка.</p>`,
  },
  iphones: {
    eyebrow: 'Кейс · инфографика',
    title: 'Evolution of iPhones',
    html: `<p><b>Задача:</b> история iPhone с 2007 года умещалась в таблицу, которую никто не читал.</p>
      <p><b>Что сделал:</b> вертикальная инфографика: модели по годам, характеристики, вес и цвета — всё на одной оси.</p>
      <p><b>Результат:</b> сравнение моделей читается за минуту, без пересказа.</p>`,
  },
  figma: {
    eyebrow: 'Кейс · инфографика',
    title: 'Development of Figma',
    html: `<p><b>Задача:</b> рассказать историю Figma от идеи до 2022 года коротко и наглядно.</p>
      <p><b>Что сделал:</b> таймлайн с ключевыми этапами, цифрами и визуалом в стиле самой Figma.</p>
      <p><b>Результат:</b> один лист вместо статьи — используют в презентациях и блоге.</p>`,
  },
  archday: {
    eyebrow: 'Кейс · графика',
    title: 'Architecture Day',
    html: `<p><b>Задача:</b> фестивалю нужна была серия афиш с характером и единым языком.</p>
      <p><b>Что сделал:</b> 3D-типографика, строгая сетка и три цветовых варианта под разные носители.</p>
      <p><b>Результат:</b> серия ушла в печать и в соцсети площадки.</p>`,
  },
};

document.querySelectorAll('.case').forEach((card) => {
  const open = () => openModal(CASES[card.dataset.case]);
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

/* footer year */
document.querySelector('#year').textContent = new Date().getFullYear();

/* refresh triggers after fonts/layout settle */
addEventListener('load', () => ScrollTrigger.refresh());
