const ASSETS = {
  characterGLB: '',
  laptopGLB: '',
  avatarImg: 'aman.png'
};

const PROJECTS = [
  { id: '01', title: 'PDF Directory Parser', meta: 'Python · 1,047 pages' },
  { id: '02', title: '16-Sheet Excel Merger', meta: 'Pandas · CSV Output' },
  { id: '03', title: '3D Spatial Portfolio', meta: 'Three.js · Glass UI' },
  { id: '04', title: 'Formspree Contact Flow', meta: 'HTML · JS · Vercel' },
  { id: '05', title: 'Data Cleanup Audits', meta: 'Deduplication · QA' },
  { id: '06', title: 'Linux Lab Automation', meta: 'UTM · CLI · Python' },
  { id: '07', title: 'Pyodide Web Parser', meta: 'In-Browser Python' },
  { id: '08', title: 'Editorial Pitch Deck', meta: '16:9 Slide System' },
  { id: '09', title: 'Analytics Dashboard', meta: 'KPIs · Interactive' }
];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const projectsGrid = document.getElementById('projectsGrid');
let projOffset = 0;

function renderProjects() {
  projectsGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const p = PROJECTS[(projOffset + i) % PROJECTS.length];
    const card = document.createElement('div');
    card.className = 'proj-tile';

    const num = document.createElement('div');
    num.className = 'proj-tile-num';
    num.textContent = `PROJECT ${p.id}`;

    const title = document.createElement('div');
    title.className = 'proj-tile-title';
    title.textContent = p.title;

    const meta = document.createElement('div');
    meta.className = 'proj-tile-meta';
    meta.textContent = p.meta;

    card.append(num, title, meta);
    projectsGrid.appendChild(card);
  }
}
renderProjects();

document.getElementById('projPrev').addEventListener('click', (e) => {
  e.stopPropagation();
  projOffset = (projOffset - 1 + PROJECTS.length) % PROJECTS.length;
  renderProjects();
});

document.getElementById('projNext').addEventListener('click', (e) => {
  e.stopPropagation();
  projOffset = (projOffset + 1) % PROJECTS.length;
  renderProjects();
});

const panels = Array.from(document.querySelectorAll('[data-panel]'));
const focusOverlay = document.getElementById('focusOverlay');
const focusContent = document.getElementById('focusContent');
const focusBar = document.getElementById('focusBar');
const focusCounter = document.getElementById('focusCounter');
let activeFocusIdx = 0;

function openFocus(idx) {
  activeFocusIdx = (idx + panels.length) % panels.length;
  const clone = panels[activeFocusIdx].cloneNode(true);
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.border = 'none';
  clone.style.background = 'transparent';
  clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  focusContent.innerHTML = '';
  focusContent.appendChild(clone);
  focusCounter.textContent = `${String(activeFocusIdx + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
  focusOverlay.classList.add('open');
  focusBar.classList.add('open');
}

function closeFocus() {
  focusOverlay.classList.remove('open');
  focusBar.classList.remove('open');
}

document.querySelectorAll('[data-focus]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    openFocus(parseInt(btn.dataset.focus, 10));
  });
});

panels.forEach((p, idx) => {
  p.addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    openFocus(idx);
  });
});

document.getElementById('laptopAnchor').addEventListener('click', () => openFocus(0));
document.getElementById('focusPrev').addEventListener('click', () => openFocus(activeFocusIdx - 1));
document.getElementById('focusNext').addEventListener('click', () => openFocus(activeFocusIdx + 1));
document.getElementById('focusClose').addEventListener('click', closeFocus);
focusOverlay.addEventListener('click', (e) => { if (e.target === focusOverlay) closeFocus(); });

window.addEventListener('keydown', (e) => {
  if (!focusOverlay.classList.contains('open')) return;
  if (e.key === 'ArrowRight') openFocus(activeFocusIdx + 1);
  if (e.key === 'ArrowLeft') openFocus(activeFocusIdx - 1);
  if (e.key === 'Escape') closeFocus();
});

let mouseX = 0;
let mouseY = 0;
window.addEventListener('pointermove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  if (reducedMotion) return;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const rect = el.getBoundingClientRect();
    const cx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width || 1);
    const cy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height || 1);
    const rx = Math.max(-5, Math.min(5, -cy * 4));
    const ry = Math.max(-5, Math.min(5, cx * 4));
    el.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
});

/* Three.js Background Particles */
const bgCanvas = document.getElementById('bg-particles');
const bgScene = new THREE.Scene();
const bgCam = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
bgCam.position.z = 8;
const bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: true });
bgRenderer.setSize(window.innerWidth, window.innerHeight);
bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const pCount = 90;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 22;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: 0xc084fc, size: 0.08, transparent: true, opacity: 0.55 })
);
bgScene.add(particles);

/* Three.js 2.5D Cartoon Rig (Cutout + Waving Hand + Cute Blink/Sparkle Layer) */
function buildCutoutTexture(img) {
  const canvas = document.createElement('canvas');
  const w = img.naturalWidth || img.width || 512;
  const h = img.naturalHeight || img.height || 512;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const bgR = px[0], bgG = px[1], bgB = px[2];
  const threshold = 36;
  const visited = new Uint8Array(w * h);
  const stack = [];

  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + (w - 1));

  while (stack.length) {
    const idx = stack.pop();
    if (visited[idx]) continue;
    visited[idx] = 1;
    const p = idx * 4;
    const dist = Math.abs(px[p] - bgR) + Math.abs(px[p + 1] - bgG) + Math.abs(px[p + 2] - bgB);
    if (dist <= threshold * 3) {
      px[p + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) stack.push(idx - 1);
      if (x < w - 1) stack.push(idx + 1);
      if (y > 0) stack.push(idx - w);
      if (y < h - 1) stack.push(idx + w);
    }
  }
  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeExpressionCanvas() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  return c;
}

function drawExpression(ctx, blinking) {
  ctx.clearRect(0, 0, 256, 128);
  // Soft pink blush cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
  ctx.beginPath();
  ctx.ellipse(58, 72, 18, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(198, 72, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1f1633';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  if (blinking) {
    ctx.beginPath();
    ctx.moveTo(64, 52); ctx.quadraticCurveTo(84, 62, 104, 52);
    ctx.moveTo(152, 52); ctx.quadraticCurveTo(172, 62, 192, 52);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1f1633';
    ctx.beginPath();
    ctx.arc(84, 50, 8, 0, Math.PI * 2);
    ctx.arc(172, 50, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(81, 47, 3, 0, Math.PI * 2);
    ctx.arc(169, 47, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute smile
  ctx.beginPath();
  ctx.arc(128, 66, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

const heroCharEl = document.getElementById('hero-char-canvas');
const charScene = new THREE.Scene();
const charCam = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
charCam.position.set(0, 0.05, 4.5);
const charRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
charRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
heroCharEl.appendChild(charRenderer.domElement);

charScene.add(new THREE.AmbientLight(0xffffff, 0.9));
const charLight = new THREE.DirectionalLight(0xec4899, 1.4);
charLight.position.set(2, 4, 4);
charScene.add(charLight);

const rigRoot = new THREE.Group();
charScene.add(rigRoot);

let cutoutMesh = null;
let handPivot = null;
let exprTex = null;
const exprCanvas = makeExpressionCanvas();
const exprCtx = exprCanvas.getContext('2d');
drawExpression(exprCtx, false);

const avatarImgEl = new Image();
avatarImgEl.crossOrigin = 'anonymous';
avatarImgEl.onload = () => {
  const tex = buildCutoutTexture(avatarImgEl);
  cutoutMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 2.45),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })
  );
  rigRoot.add(cutoutMesh);

  // Cute expression overlay plane (subtle blink/smile accent)
  exprTex = new THREE.CanvasTexture(exprCanvas);
  exprTex.colorSpace = THREE.SRGBColorSpace;
  const exprPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.45),
    new THREE.MeshBasicMaterial({ map: exprTex, transparent: true, opacity: 0.25 })
  );
  exprPlane.position.set(0, 0.18, 0.04);
  rigRoot.add(exprPlane);

  // Articulated 3D waving glove/hand pivot on the right side
  handPivot = new THREE.Group();
  handPivot.position.set(0.95, -0.1, 0.12);

  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xf8f5ff,
    emissive: 0xa855f7,
    emissiveIntensity: 0.22,
    roughness: 0.35
  });
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), gloveMat);
  palm.scale.set(0.9, 1.15, 0.65);
  palm.position.y = 0.26;
  handPivot.add(palm);

  for (let i = -1; i <= 1; i++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 10), gloveMat);
    finger.position.set(i * 0.11, 0.52, 0);
    finger.rotation.z = -i * 0.22;
    handPivot.add(finger);
  }
  rigRoot.add(handPivot);

  if (ASSETS.characterGLB && THREE.GLTFLoader) {
    new THREE.GLTFLoader().load(ASSETS.characterGLB, (gltf) => {
      rigRoot.visible = false;
      charScene.add(gltf.scene);
    });
  }
};
avatarImgEl.src = ASSETS.avatarImg;

const heroHelloBubble = document.getElementById('heroHelloBubble');
let waveBoostUntil = 0;

function triggerHeroHello() {
  heroCharEl.classList.add('visible');
  waveBoostUntil = performance.now() + 2800;
  setTimeout(() => heroHelloBubble.classList.add('show'), 220);
}

setTimeout(triggerHeroHello, reducedMotion ? 0 : 650);
heroCharEl.addEventListener('click', (e) => {
  e.stopPropagation();
  heroHelloBubble.classList.remove('show');
  triggerHeroHello();
});

/* Bottom-Left 3D Laptop */
const lapEl = document.getElementById('laptop-3d-container');
const lapScene = new THREE.Scene();
const lapCam = new THREE.PerspectiveCamera(32, 215 / 165, 0.1, 50);
lapCam.position.set(0, 1.4, 4.4);
lapCam.lookAt(0, 0.2, 0);
const lapRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
lapRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
lapRenderer.setSize(215, 165);
lapEl.appendChild(lapRenderer.domElement);

lapScene.add(new THREE.AmbientLight(0xffffff, 0.85));
const lapKey = new THREE.DirectionalLight(0xa855f7, 2.2);
lapKey.position.set(3, 4, 4);
lapScene.add(lapKey);

const lapGroup = new THREE.Group();
const lapBodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1530, metalness: 0.78, roughness: 0.25 });
const lapScreenMat = new THREE.MeshStandardMaterial({ color: 0x0f0720, emissive: 0xec4899, emissiveIntensity: 0.48, roughness: 0.15 });
lapGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.4), lapBodyMat));

const lidPivot = new THREE.Group();
lidPivot.position.set(0, 0.05, -0.68);
const lid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 0.08), lapBodyMat);
lid.position.set(0, 0.65, 0);
lidPivot.add(lid);
const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), lapScreenMat);
scr.position.set(0, 0.65, 0.045);
lidPivot.add(scr);
lapGroup.add(lidPivot);
lapGroup.rotation.y = 0.42;
lapScene.add(lapGroup);

if (ASSETS.laptopGLB && THREE.GLTFLoader) {
  new THREE.GLTFLoader().load(ASSETS.laptopGLB, (gltf) => {
    lapGroup.visible = false;
    lapScene.add(gltf.scene);
  });
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  bgCam.aspect = w / h;
  bgCam.updateProjectionMatrix();
  bgRenderer.setSize(w, h);

  const cr = heroCharEl.getBoundingClientRect();
  if (cr.width && cr.height) {
    charCam.aspect = cr.width / cr.height;
    charCam.updateProjectionMatrix();
    charRenderer.setSize(cr.width, cr.height);
  }
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
let lastBlink = false;

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const waving = performance.now() < waveBoostUntil;

  if (!reducedMotion) {
    particles.rotation.y = t * 0.04;

    if (cutoutMesh) {
      const popScale = Math.min(1, 0.72 + t * 0.45);
      rigRoot.scale.set(popScale, popScale * (1 + Math.sin(t * 3.2) * 0.03), popScale);
      rigRoot.position.y = Math.sin(t * 2.1) * 0.09;
      rigRoot.rotation.y += (mouseX * 0.28 - rigRoot.rotation.y) * 0.08;
      rigRoot.rotation.z = waving ? Math.sin(t * 10) * 0.07 : Math.sin(t * 2.2) * 0.025;
    }

    if (handPivot) {
      handPivot.rotation.z = waving
        ? -0.35 + Math.sin(t * 13) * 0.48
        : -0.15 + Math.sin(t * 2.8) * 0.14;
    }

    if (exprTex) {
      const blink = (t % 4.2) > 4.02;
      if (blink !== lastBlink) {
        drawExpression(exprCtx, blink);
        exprTex.needsUpdate = true;
        lastBlink = blink;
      }
    }

    lidPivot.rotation.x = Math.min(-0.3, -1.45 + t * 0.9);
    lapGroup.position.y = Math.sin(t * 1.9) * 0.07;
  }

  bgRenderer.render(bgScene, bgCam);
  charRenderer.render(charScene, charCam);
  lapRenderer.render(lapScene, lapCam);
}
animate();
