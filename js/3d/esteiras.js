// Visão 3D (protótipo) do tabuleiro, somente para desenhar.
// Carregado apenas com ?3d=1. Lê grid, W, H e gridVersion do jogo; não escreve no estado.
// A interação de construção continua no 2D nesta etapa.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';

const ALTURA_BASE = 0.1;
const ITEM_CORES = {};
const corDoItem = (k) => {
  if (!ITEM_CORES[k]) {
    let h = 0;
    for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    ITEM_CORES[k] = new THREE.Color().setHSL((h % 360) / 360, 0.65, 0.55);
  }
  return ITEM_CORES[k];
};

const canvas3d = document.createElement('canvas');
canvas3d.id = 'map3d';
canvas3d.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;background:#18272c';
cv.parentNode.insertBefore(canvas3d, cv); // ocupa o lugar do mapa 2D, sem cobrir a interface
const log = (m) => { if (window.fabrik3dLog) window.fabrik3dLog(m); };
log('[3D] módulo esteiras carregou');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true });
  log('[3D] WebGL ok');
} catch (err) {
  log('[3D] WebGL falhou: ' + err.message);
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

const cena = new THREE.Scene();
cena.background = new THREE.Color('#18272c');
cena.add(new THREE.AmbientLight(0xffffff, 0.7));
const sol = new THREE.DirectionalLight(0xffffff, 0.6);
sol.position.set(20, 60, 30);
cena.add(sol);

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
cam.up.set(0, 0, -1); // linhas de cima do mapa ficam em cima na tela, como no 2D
let alvoX = 64, alvoZ = 64, alturaVisivel = 40;

const geoCaixa = new THREE.BoxGeometry(1, 1, 1);
const matEstrutura = new THREE.MeshStandardMaterial({ roughness: 0.8 });
const matItem = new THREE.MeshStandardMaterial({ roughness: 0.5 });
let malhaEstruturas = null, malhaItens = null, indicesEsteiras = [], versaoAtual = -1;

function reconstruir() {
  if (typeof grid === 'undefined' || !grid) return;
  if (malhaEstruturas) { cena.remove(malhaEstruturas); malhaEstruturas.dispose(); }
  if (malhaItens) { cena.remove(malhaItens); malhaItens.dispose(); }
  const total = W * H;
  const estruturas = [];
  indicesEsteiras = [];
  for (let i = 0; i < total; i++) {
    const c = grid[i];
    if (!c) continue;
    estruturas.push(i);
    if (c.type === 'belt') indicesEsteiras.push(i);
  }
  malhaEstruturas = new THREE.InstancedMesh(geoCaixa, matEstrutura, Math.max(1, estruturas.length));
  const m = new THREE.Matrix4(), cor = new THREE.Color();
  estruturas.forEach((i, k) => {
    const c = grid[i];
    const alt = c.type === 'belt' ? ALTURA_BASE : 0.6;
    m.makeScale(0.9, alt, 0.9);
    m.setPosition(i % W + 0.5, alt / 2, Math.floor(i / W) + 0.5);
    malhaEstruturas.setMatrixAt(k, m);
    cor.set(c.type === 'belt' ? '#8a8f94' : '#7a5c3a');
    malhaEstruturas.setColorAt(k, cor);
  });
  malhaEstruturas.instanceMatrix.needsUpdate = true;
  if (malhaEstruturas.instanceColor) malhaEstruturas.instanceColor.needsUpdate = true;
  cena.add(malhaEstruturas);

  malhaItens = new THREE.InstancedMesh(geoCaixa, matItem, Math.max(1, indicesEsteiras.length));
  malhaItens.count = indicesEsteiras.length;
  cena.add(malhaItens);
  if (versaoAtual === -1 && estruturas.length) {
    // Primeira montagem: enquadra as estruturas existentes na tela.
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const i of estruturas) {
      const x = i % W, z = Math.floor(i / W);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    alvoX = (minX + maxX) / 2 + 0.5;
    alvoZ = (minZ + maxZ) / 2 + 0.5;
    alturaVisivel = Math.min(140, Math.max(12, (Math.max(maxX - minX, maxZ - minZ) + 4) * 1.2));
    ajustarCamera();
  }
  log('[3D] estruturas: ' + estruturas.length + ' · esteiras: ' + indicesEsteiras.length + ' · versão ' + gridVersion);
  versaoAtual = gridVersion;
}

function atualizarItens() {
  if (!malhaItens || typeof grid === 'undefined') return;
  const m = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  indicesEsteiras.forEach((i, k) => {
    const c = grid[i];
    if (c && c.item) {
      m.makeScale(0.35, 0.35, 0.35);
      m.setPosition(i % W + 0.5, ALTURA_BASE + 0.2, Math.floor(i / W) + 0.5);
      malhaItens.setMatrixAt(k, m);
      malhaItens.setColorAt(k, corDoItem(c.item));
    } else {
      malhaItens.setMatrixAt(k, zero);
    }
  });
  malhaItens.instanceMatrix.needsUpdate = true;
  if (malhaItens.instanceColor) malhaItens.instanceColor.needsUpdate = true;
}

function ajustarCamera() {
  const w = canvas3d.clientWidth || 1, h = canvas3d.clientHeight || 1, aspecto = w / h;
  const meiaAltura = alturaVisivel / 2, meiaLargura = meiaAltura * aspecto;
  cam.left = -meiaLargura; cam.right = meiaLargura;
  cam.top = meiaAltura; cam.bottom = -meiaAltura;
  cam.position.set(alvoX, 100, alvoZ);
  cam.lookAt(alvoX, 0, alvoZ);
  cam.updateProjectionMatrix();
}

// Toque: um dedo arrasta o mapa; dois dedos aproximam ou afastam (pinça).
// Mouse: arrastar e roda continuam funcionando no computador.
const ponteiros = new Map();
let arrastando = null, distanciaAnterior = null;
const ancorar = (p) => { const id = [...ponteiros.keys()][0]; const q = ponteiros.get(id); arrastando = { x: q.x, z: q.y, ax: alvoX, az: alvoZ }; };
canvas3d.addEventListener('pointerdown', (e) => {
  canvas3d.setPointerCapture(e.pointerId);
  ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  distanciaAnterior = null;
  ancorar();
});
canvas3d.addEventListener('pointermove', (e) => {
  if (!ponteiros.has(e.pointerId)) return;
  ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ponteiros.size >= 2) {
    const [a, b] = [...ponteiros.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (distanciaAnterior && d > 0) {
      alturaVisivel = Math.min(140, Math.max(8, alturaVisivel * (distanciaAnterior / d)));
      ajustarCamera();
    }
    distanciaAnterior = d;
  } else if (arrastando) {
    const escala = alturaVisivel / (canvas3d.clientHeight || 1);
    alvoX = arrastando.ax - (e.clientX - arrastando.x) * escala;
    alvoZ = arrastando.az - (e.clientY - arrastando.z) * escala;
    ajustarCamera();
  }
});
const soltar = (e) => {
  ponteiros.delete(e.pointerId);
  distanciaAnterior = null;
  if (ponteiros.size === 0) arrastando = null;
  else { ancorar(); const [q] = [...ponteiros.values()]; arrastando = { x: q.x, z: q.y, ax: alvoX, az: alvoZ }; }
};
canvas3d.addEventListener('pointerup', soltar);
canvas3d.addEventListener('pointercancel', soltar);
canvas3d.addEventListener('wheel', (e) => {
  e.preventDefault();
  alturaVisivel = Math.min(140, Math.max(8, alturaVisivel * (e.deltaY > 0 ? 1.1 : 0.9)));
  ajustarCamera();
}, { passive: false });
new ResizeObserver(() => { renderer.setSize(canvas3d.clientWidth || 1, canvas3d.clientHeight || 1, false); ajustarCamera(); }).observe(canvas3d);

renderer.setSize(canvas3d.clientWidth || 1, canvas3d.clientHeight || 1, false);
ajustarCamera();

function quadro() {
  if (typeof gridVersion !== 'undefined' && gridVersion !== versaoAtual) reconstruir();
  atualizarItens();
  renderer.render(cena, cam);
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
console.info('[3D] visão de esteiras ativa (protótipo). Arraste para mover, roda para zoom.');
