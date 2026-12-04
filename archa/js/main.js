/**
 * Omina uchun moslashtirilgan kirish nuqtasi.
 * Asl loyiha: Pan Wang, «Grand Luxury Tree» (MIT) — LICENSE faylga qarang.
 * O'zgarishlar: kamera/qo'l ishoralari olib tashlandi, barmoq bilan bosish orqali boshqariladi,
 * suratlar o'rniga o'zbekcha tilak-kartochkalar osiladi.
 */
import { STATE, applyQuality } from './config.js';
import { initScene, composer, controls, mainGroup, clock, camera, renderer } from './scene.js';
import { createTree, createDust, updateStar } from './tree.js';
import { createSnow, updateSnow } from './snow.js';
import { initPhotos, loadInitialPhotos } from './photos.js';
import { updateParticles, particleSystem } from './particle.js';

const TILAKLAR = [
  "Sen — mening eng katta sovg'am",
  "2027 — faqat birga",
  "Toshkent + Andijon = 0 km",
  "Har bir qor parchasi — bitta sog'inch",
  "Birinchi qordagi birinchi tilagim — sen",
  "Kelasi yil: bitta deraza, bitta archa",
  "Kulgingni sog'indim",
  "Seni sevaman, Omina",
];

const MASLAHAT = {
  TREE: "archaga bir marta teg ✨",
  SCATTER: "yana teg — bitta tilak senga uchib keladi",
  FOCUS: "teg — archa qaytib yig'iladi 🎄",
};

let tilakIndeks = 0;

function boot() {
  applyQuality();
  initScene();
  createTree();
  createDust();
  createSnow();
  initPhotos();
  kameraniMosla();
  addEventListener('resize', kameraniMosla);
  teginishni_ula();
  animate();
  loadInitialPhotos(TILAKLAR).then(() => document.body.classList.add('tayyor'));
  maslahat();
}

/** Tor telefon ekranida archa va kartochkalar sig'ishi uchun kamerani uzoqlashtiramiz. */
function kameraniMosla() {
  const tanH = Math.tan((camera.fov * Math.PI) / 360);
  const z = Math.max(50, 12.5 / (tanH * camera.aspect));
  camera.position.set(0, 2, z);
  controls.maxDistance = Math.max(120, z + 20);
  controls.update();
}

/** Qisqa bosish rejimni almashtiradi: archa → yulduzlar → tilak → archa. Tortish esa aylantiradi. */
function teginishni_ula() {
  const el = renderer.domElement;
  let bosh = null;
  el.addEventListener('pointerdown', (e) => { bosh = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  el.addEventListener('pointerup', (e) => {
    if (!bosh) return;
    const qisqa = performance.now() - bosh.t < 400 && Math.hypot(e.clientX - bosh.x, e.clientY - bosh.y) < 12;
    bosh = null;
    if (qisqa) keyingiRejim();
  });
}

function keyingiRejim() {
  if (STATE.mode === 'TREE') {
    STATE.mode = 'SCATTER';
    STATE.focusTarget = null;
  } else if (STATE.mode === 'SCATTER') {
    const tilaklar = particleSystem.filter((p) => p.type === 'PHOTO');
    if (tilaklar.length) {
      STATE.focusTarget = tilaklar[tilakIndeks % tilaklar.length].mesh;
      tilakIndeks++;
      STATE.mode = 'FOCUS';
    } else {
      STATE.mode = 'TREE';
    }
  } else {
    STATE.mode = 'TREE';
    STATE.focusTarget = null;
  }
  try { navigator.vibrate?.(12); } catch { /* ahamiyatsiz */ }
  maslahat();
}

function maslahat() {
  const el = document.getElementById('maslahat');
  if (el) el.textContent = MASLAHAT[STATE.mode];
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  aylantir(dt);
  mainGroup.updateMatrixWorld(true);
  updateParticles(dt, STATE.mode, STATE.focusTarget);
  updateSnow(dt);
  updateStar();
  controls.update();
  composer.render();
}

function aylantir(dt) {
  if (!STATE.userControllingCamera) {
    const spin = STATE.mode === 'TREE' ? 0.3 : 0.1;
    STATE.rotation.y += spin * dt;
    if (STATE.mode === 'TREE') STATE.rotation.x += (0 - STATE.rotation.x) * 2.0 * dt;
  }
  mainGroup.rotation.y = STATE.rotation.y;
  mainGroup.rotation.x = STATE.rotation.x;
}

try {
  boot();
} catch (e) {
  console.error(e);
  document.getElementById('xato').hidden = false;
}
