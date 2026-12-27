const ASSETS = {
  characterGLB: './aman.glb', // Apni GLB file ka exact naam yahan rakhein
  characterFBX: './aman.fbx', // Fallback agar GLB fail ho
  dracoLocalPath: '/draco/', // Local folder (agar ho)
  dracoCdnPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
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

/* Three.js Character Stage (GLB + Draco + WebP + Mixamo + Fallback Cutout) */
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

const heroCharEl = document.getElementById('hero-char-canvas');
const charScene = new THREE.Scene();
const charCam = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
charCam.position.set(0, 0.9, 4.4);
const charRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
charRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
charRenderer.outputColorSpace = THREE.SRGBColorSpace;
heroCharEl.appendChild(charRenderer.domElement);

charScene.add(new THREE.AmbientLight(0xffffff, 1.15));
const charKey = new THREE.DirectionalLight(0xec4899, 1.8);
charKey.position.set(3, 5, 4);
charScene.add(charKey);
const charRim = new THREE.DirectionalLight(0x22d3ee, 1.3);
charRim.position.set(-3, 2, -2);
charScene.add(charRim);

const rigRoot = new THREE.Group();
charScene.add(rigRoot);

let cutoutMesh = null;
let modelRoot = null;
let charMixer = null;
let primaryAction = null;
const mixerActions = {};

const avatarImgEl = new Image();
avatarImgEl.crossOrigin = 'anonymous';
avatarImgEl.onload = () => {
  const tex = buildCutoutTexture(avatarImgEl);
  cutoutMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 2.45),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })
  );
  cutoutMesh.position.y = 0.85;
  if (!modelRoot) rigRoot.add(cutoutMesh);
};
avatarImgEl.src = ASSETS.avatarImg;

function mountCharacterModel(obj, animations) {
  modelRoot = obj;

  modelRoot.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material?.map) {
        child.material.map.colorSpace = THREE.SRGBColorSpace;
      }
    }
  });

  const box = new THREE.Box3().setFromObject(modelRoot);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  modelRoot.scale.multiplyScalar(2.0 / maxDim);

  const scaledBox = new THREE.Box3().setFromObject(modelRoot);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  modelRoot.position.set(-center.x, -scaledBox.min.y, -center.z);

  if (cutoutMesh) cutoutMesh.visible = false;
  rigRoot.add(modelRoot);

  if (animations && animations.length) {
    charMixer = new THREE.AnimationMixer(modelRoot);
    animations.forEach((clip) => {
      mixerActions[clip.name.toLowerCase()] = charMixer.clipAction(clip);
    });
    const clip =
      animations.find((a) => a.name === 'mixamo.com') ||
      animations[0];
    primaryAction = charMixer.clipAction(clip);
    primaryAction.reset().play();
  }
}

function playCharAction(name) {
  const next = mixerActions[name] || primaryAction;
  if (!next) return;
  Object.values(mixerActions).forEach((action) => action.fadeOut(0.2));
  next.reset().fadeIn(0.2).play();
}

function loadFBXFallback() {
  if (!ASSETS.characterFBX || !THREE.FBXLoader) {
    if (cutoutMesh) cutoutMesh.visible = true;
    return;
  }
  new THREE.FBXLoader().load(
    ASSETS.characterFBX,
    (fbx) => mountCharacterModel(fbx, fbx.animations),
    undefined,
    (err) => {
      console.warn('FBX fallback failed:', err);
      if (cutoutMesh) cutoutMesh.visible = true;
    }
  );
}

function tryLoadGLB(decoderPath, onFinalFail) {
  const gltfLoader = new THREE.GLTFLoader();
  if (THREE.DRACOLoader) {
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath(decoderPath);
    gltfLoader.setDRACOLoader(dracoLoader);
  }
  gltfLoader.load(
    ASSETS.characterGLB,
    (gltf) => {
      console.log('GLB loaded:', gltf.animations.map((a) => a.name));
      mountCharacterModel(gltf.scene, gltf.animations);
    },
    undefined,
    (err) => {
      console.error('GLB load failed with decoder', decoderPath, ':', ASSETS.characterGLB, err);
      onFinalFail();
    }
  );
}

if (ASSETS.characterGLB && THREE.GLTFLoader) {
  tryLoadGLB(ASSETS.dracoLocalPath, () => {
    tryLoadGLB(ASSETS.dracoCdnPath, loadFBXFallback);
  });
} else {
  loadFBXFallback();
}

const heroHelloBubble = document.getElementById('heroHelloBubble');
let waveBoostUntil = 0;

function triggerHeroHello() {
  heroCharEl.classList.add('visible');
  waveBoostUntil = performance.now() + 2800;
  setTimeout(() => heroHelloBubble.classList.add('show'), 220);

  if (mixerActions.wave || mixerActions.greeting) {
    playCharAction(mixerActions.wave ? 'wave' : 'greeting');
    setTimeout(() => {
      if (mixerActions.idle) playCharAction('idle');
      else if (primaryAction) primaryAction.reset().play();
    }, 2800);
  } else if (primaryAction) {
    primaryAction.reset().play();
  }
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

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const t = clock.elapsedTime;
  const waving = performance.now() < waveBoostUntil;

  if (charMixer && !reducedMotion) {
    charMixer.update(delta);
  }

  if (!reducedMotion) {
    particles.rotation.y = t * 0.04;

    if (modelRoot) {
      rigRoot.rotation.y += (mouseX * 0.35 - rigRoot.rotation.y) * 0.08;
      rigRoot.position.y = Math.sin(t * 2.0) * 0.04;
    } else if (cutoutMesh) {
      const walkStep = Math.sin(t * (waving ? 9 : 4.2));
      const popScale = Math.min(1, 0.78 + t * 0.45);
      rigRoot.scale.set(
        popScale * (1 + Math.abs(walkStep) * 0.03),
        popScale * (1 - Math.abs(walkStep) * 0.025),
        popScale
      );
      rigRoot.position.y = Math.abs(walkStep) * 0.11;
      rigRoot.position.x = Math.sin(t * 1.4) * 0.08;
      rigRoot.rotation.y += (mouseX * 0.25 - rigRoot.rotation.y) * 0.08;
      rigRoot.rotation.z = waving ? walkStep * 0.11 : walkStep * 0.04;
    }

    lidPivot.rotation.x = Math.min(-0.3, -1.45 + t * 0.9);
    lapGroup.position.y = Math.sin(t * 1.9) * 0.07;
  }

  bgRenderer.render(bgScene, bgCam);
  charRenderer.render(charScene, charCam);
  lapRenderer.render(lapScene, lapCam);
}
animate();
