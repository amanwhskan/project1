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

const texLoader = new THREE.TextureLoader();
let sharedAvatarTex = null;

function buildAvatarRig(avatarTex, options = {}) {
  const { withOrbits = false, armWaveAngle = -0.85 } = options;
  const group = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, metalness: 0.72, roughness: 0.22 });
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1b142d, metalness: 0.45, roughness: 0.38 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35, metalness: 0.12 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff6b4a, emissiveIntensity: 0.35, roughness: 0.25 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.68, 12, 24), suitMat);
  torso.position.y = -0.45;
  group.add(torso);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 20), coreMat);
  core.rotation.x = Math.PI / 2;
  core.position.set(0, -0.25, 0.49);
  group.add(core);

  const cardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.18), frameMat);
  cardFrame.position.y = 0.66;
  group.add(cardFrame);

  const portraitMat = avatarTex
    ? new THREE.MeshStandardMaterial({ map: avatarTex, roughness: 0.28, metalness: 0.05 })
    : new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.3 });
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), portraitMat);
  portrait.position.set(0, 0.66, 0.1);
  group.add(portrait);

  const armGeo = new THREE.CapsuleGeometry(0.14, 0.48, 8, 16);
  const leftArm = new THREE.Mesh(armGeo, chromeMat);
  leftArm.position.set(-0.74, -0.24, 0.08);
  leftArm.rotation.z = 0.42;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, chromeMat);
  rightArm.position.set(0.74, -0.06, 0.16);
  rightArm.rotation.z = armWaveAngle;
  group.add(rightArm);

  let ringA = null;
  let ringB = null;
  if (withOrbits) {
    ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.018, 12, 80),
      new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.32 })
    );
    ringA.rotation.set(1.18, 0.2, 0);
    group.add(ringA);

    ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.74, 0.014, 12, 80),
      new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0.28 })
    );
    ringB.rotation.set(0.75, -0.45, 0);
    group.add(ringB);
  }

  group.userData = { cardFrame, leftArm, rightArm, ringA, ringB };
  return group;
}

const heroCharEl = document.getElementById('hero-char-canvas');
const charScene = new THREE.Scene();
const charCam = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
charCam.position.set(0, 0.35, 5.4);
const charRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
charRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
heroCharEl.appendChild(charRenderer.domElement);

charScene.add(new THREE.AmbientLight(0xffffff, 0.85));
const l1 = new THREE.DirectionalLight(0xec4899, 2.4);
l1.position.set(4, 5, 4);
charScene.add(l1);
const l2 = new THREE.DirectionalLight(0x22d3ee, 1.9);
l2.position.set(-4, 2, -2);
charScene.add(l2);

const heroHolder = new THREE.Group();
charScene.add(heroHolder);

// Right-side 3D Hello Host scene (second-photo style rig + orbits)
const helloEl = document.getElementById('hello-3d-canvas');
const helloScene = new THREE.Scene();
const helloCam = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
helloCam.position.set(0, 0.32, 4.1);
const helloRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
helloRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
helloEl.appendChild(helloRenderer.domElement);

helloScene.add(new THREE.AmbientLight(0xffffff, 0.85));
const hKey = new THREE.DirectionalLight(0xff6b4a, 2.1);
hKey.position.set(3, 4, 4);
helloScene.add(hKey);
const hRim = new THREE.DirectionalLight(0x5eead4, 1.7);
hRim.position.set(-3, 2, -2);
helloScene.add(hRim);

const helloHolder = new THREE.Group();
helloScene.add(helloHolder);

let charGroup = null;
let helloRig = null;

texLoader.load(
  ASSETS.avatarImg,
  (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    sharedAvatarTex = tex;
    charGroup = buildAvatarRig(sharedAvatarTex, { withOrbits: false });
    heroHolder.add(charGroup);
    helloRig = buildAvatarRig(sharedAvatarTex, { withOrbits: true, armWaveAngle: -1.15 });
    helloHolder.add(helloRig);
    if (ASSETS.characterGLB && THREE.GLTFLoader) {
      new THREE.GLTFLoader().load(ASSETS.characterGLB, (gltf) => {
        charGroup.visible = false;
        heroHolder.add(gltf.scene);
      });
    }
  },
  undefined,
  () => {
    charGroup = buildAvatarRig(null, { withOrbits: false });
    heroHolder.add(charGroup);
    helloRig = buildAvatarRig(null, { withOrbits: true, armWaveAngle: -1.15 });
    helloHolder.add(helloRig);
  }
);

// Auto pop-up + "Hello!" speech bubble + replay on click
const helloHost = document.getElementById('helloHost');
const helloBubble = document.getElementById('helloBubble');
const helloClose = document.getElementById('helloClose');
const helloStage = document.getElementById('helloStage');
let waveBoostUntil = 0;

function triggerHelloPopup() {
  helloHost.classList.add('visible');
  waveBoostUntil = performance.now() + 2600;
  setTimeout(() => helloBubble.classList.add('show'), 220);
}

setTimeout(triggerHelloPopup, reducedMotion ? 0 : 900);

helloStage.addEventListener('click', () => {
  helloBubble.classList.remove('show');
  triggerHelloPopup();
});

helloClose.addEventListener('click', (e) => {
  e.stopPropagation();
  helloBubble.classList.remove('show');
  helloHost.classList.remove('visible');
});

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

  const hr = helloEl.getBoundingClientRect();
  if (hr.width && hr.height) {
    helloCam.aspect = hr.width / hr.height;
    helloCam.updateProjectionMatrix();
    helloRenderer.setSize(hr.width, hr.height);
  }
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const now = performance.now();
  const waving = now < waveBoostUntil;

  if (!reducedMotion) {
    particles.rotation.y = t * 0.04;

    if (charGroup) {
      charGroup.position.y = Math.sin(t * 1.6) * 0.09;
      charGroup.rotation.y += (mouseX * 0.45 - charGroup.rotation.y) * 0.07;
      charGroup.rotation.x += (mouseY * 0.18 - charGroup.rotation.x) * 0.07;
    }

    if (helloRig) {
      helloRig.position.y = Math.sin(t * 2.1) * 0.08;
      helloRig.rotation.y += (mouseX * 0.35 - helloRig.rotation.y) * 0.08;
      helloRig.userData.rightArm.rotation.z = waving
        ? -1.25 + Math.sin(t * 11) * 0.42
        : -0.92 + Math.sin(t * 2.6) * 0.12;
      if (helloRig.userData.ringA) helloRig.userData.ringA.rotation.z = t * 0.45;
      if (helloRig.userData.ringB) helloRig.userData.ringB.rotation.z = -t * 0.35;
    }

    lidPivot.rotation.x = Math.min(-0.3, -1.45 + t * 0.9);
    lapGroup.position.y = Math.sin(t * 1.9) * 0.07;
  }

  bgRenderer.render(bgScene, bgCam);
  charRenderer.render(charScene, charCam);
  helloRenderer.render(helloScene, helloCam);
  lapRenderer.render(lapScene, lapCam);
}
animate();
