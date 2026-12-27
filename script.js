const ASSETS = {
  avatarImage: 'aman.jpg',
  characterGLB: '',
  laptopGLB: ''
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroView = document.getElementById('heroView');
const deckShell = document.getElementById('deckShell');
const slides = Array.from(document.querySelectorAll('.slide'));
const slideCounter = document.getElementById('slideCounter');
const slideTitleBar = document.getElementById('slideTitleBar');
const thumbStrip = document.getElementById('thumbStrip');
const overviewModal = document.getElementById('overviewModal');
const overviewGrid = document.getElementById('overviewGrid');
const presenterPip = document.getElementById('presenterPip');
const pipReaction = document.getElementById('pipReaction');

let currentSlide = 0;
let isDeckOpen = false;
let pipReactionState = 'wave';

slides.forEach((s, idx) => {
  const title = s.dataset.title || `Slide ${idx + 1}`;
  const thumb = document.createElement('button');
  thumb.className = 'thumb-btn' + (idx === 0 ? ' active' : '');
  thumb.textContent = `${String(idx + 1).padStart(2, '0')} · ${title}`;
  thumb.addEventListener('click', () => goToSlide(idx));
  thumbStrip.appendChild(thumb);

  const ov = document.createElement('button');
  ov.className = 'ov-card ' + (s.classList.contains('slide-cream') ? 'cream' : 'dark');
  const numSpan = document.createElement('span');
  numSpan.className = 'ov-num';
  numSpan.textContent = String(idx + 1).padStart(2, '0');
  const titleEl = document.createElement('strong');
  titleEl.className = 'ov-title';
  titleEl.textContent = title;
  ov.append(numSpan, titleEl);
  ov.addEventListener('click', () => {
    goToSlide(idx);
    overviewModal.classList.remove('open');
  });
  overviewGrid.appendChild(ov);
});

function openDeck(slideIndex = 0) {
  isDeckOpen = true;
  heroView.classList.add('hidden');
  deckShell.classList.add('active');
  goToSlide(slideIndex);
  resizeAll();
}

function closeDeck() {
  isDeckOpen = false;
  deckShell.classList.remove('active');
  heroView.classList.remove('hidden');
  resizeAll();
}

function goToSlide(index) {
  const next = (index + slides.length) % slides.length;
  slides.forEach((s, i) => {
    s.classList.remove('active', 'prev');
    if (i === next) s.classList.add('active');
    else if (i < next) s.classList.add('prev');
  });
  currentSlide = next;
  const activeSlide = slides[currentSlide];
  slideCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  slideTitleBar.textContent = activeSlide.dataset.title || '';
  Array.from(thumbStrip.children).forEach((b, i) => b.classList.toggle('active', i === currentSlide));
  pipReactionState = activeSlide.dataset.reaction || 'nod';
  pipReaction.textContent = `Host · ${pipReactionState.charAt(0).toUpperCase() + pipReactionState.slice(1)}`;
}

document.getElementById('heroPresentBtn').addEventListener('click', () => openDeck(0));
document.getElementById('openDeckCta').addEventListener('click', () => openDeck(0));
document.getElementById('laptopLauncher').addEventListener('click', () => openDeck(0));
document.getElementById('laptopLauncher').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') openDeck(0);
});
document.getElementById('exitDeckBtn').addEventListener('click', closeDeck);
document.getElementById('replayHeroBtn').addEventListener('click', closeDeck);
document.getElementById('prevSlideBtn').addEventListener('click', () => goToSlide(currentSlide - 1));
document.getElementById('nextSlideBtn').addEventListener('click', () => goToSlide(currentSlide + 1));
document.getElementById('overviewBtn').addEventListener('click', () => overviewModal.classList.add('open'));
document.getElementById('closeOverviewBtn').addEventListener('click', () => overviewModal.classList.remove('open'));
document.getElementById('togglePipBtn').addEventListener('click', (e) => {
  const shown = presenterPip.classList.toggle('visible');
  e.currentTarget.textContent = shown ? 'Hide 3D Host' : 'Show 3D Host';
});
document.getElementById('resumeBtn').addEventListener('click', () => openDeck(3));

document.querySelectorAll('[data-jump]').forEach((el) => {
  el.addEventListener('click', () => openDeck(parseInt(el.dataset.jump, 10)));
});

window.addEventListener('keydown', (e) => {
  if (!isDeckOpen) return;
  if (e.key === 'ArrowRight' || e.key === ' ') goToSlide(currentSlide + 1);
  if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
  if (e.key === 'Escape') {
    if (overviewModal.classList.contains('open')) overviewModal.classList.remove('open');
    else closeDeck();
  }
});

function createAvatarTexture(callback) {
  const texLoader = new THREE.TextureLoader();
  texLoader.load(
    ASSETS.avatarImage,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      callback(tex);
    },
    undefined,
    () => callback(null)
  );
}

function buildProceduralCharacter(avatarTex) {
  const group = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1c2030, roughness: 0.45, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: 0.25, metalness: 0.4, emissive: 0xff6b4a, emissiveIntensity: 0.25 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35, metalness: 0.1 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 0.72, 12, 24), suitMat);
  torso.position.y = -0.35;
  group.add(torso);

  const coreBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), accentMat);
  coreBadge.rotation.x = Math.PI / 2;
  coreBadge.position.set(0, -0.15, 0.54);
  group.add(coreBadge);

  const headFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.24), frameMat);
  headFrame.position.y = 0.68;
  group.add(headFrame);

  const portraitMat = avatarTex
    ? new THREE.MeshStandardMaterial({ map: avatarTex, roughness: 0.3, metalness: 0.05 })
    : new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.3 });

  const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), portraitMat);
  portraitPlane.position.set(0, 0.68, 0.13);
  group.add(portraitPlane);

  const armGeo = new THREE.CapsuleGeometry(0.16, 0.55, 8, 16);
  const leftArm = new THREE.Mesh(armGeo, suitMat);
  leftArm.position.set(-0.78, -0.18, 0.05);
  leftArm.rotation.z = 0.35;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, suitMat);
  rightArm.position.set(0.78, 0.05, 0.12);
  rightArm.rotation.z = -0.85;
  group.add(rightArm);

  group.userData = { head: headFrame, rightArm, leftArm };
  return group;
}

function maybeLoadGLB(url, fallbackGroup) {
  if (!url || !THREE.GLTFLoader) return;
  const loader = new THREE.GLTFLoader();
  loader.load(url, (gltf) => {
    fallbackGroup.parent.add(gltf.scene);
    fallbackGroup.visible = false;
  });
}

const heroContainer = document.getElementById('hero-three-container');
const heroScene = new THREE.Scene();
const heroCam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
heroCam.position.set(0, 0.4, 6.2);

const heroRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
heroContainer.appendChild(heroRenderer.domElement);

heroScene.add(new THREE.AmbientLight(0xffffff, 0.8));
const keyLight = new THREE.DirectionalLight(0xff6b4a, 2.0);
keyLight.position.set(4, 5, 4);
heroScene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x5eead4, 1.6);
rimLight.position.set(-4, 2, -2);
heroScene.add(rimLight);

const heroCharHolder = new THREE.Group();
heroScene.add(heroCharHolder);

const pipContainer = document.getElementById('pip-canvas-container');
const pipScene = new THREE.Scene();
const pipCam = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
pipCam.position.set(0, 0.55, 3.3);
const pipRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
pipRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
pipContainer.appendChild(pipRenderer.domElement);
pipScene.add(new THREE.AmbientLight(0xffffff, 0.85));
const pipKey = new THREE.DirectionalLight(0xff6b4a, 1.9);
pipKey.position.set(2, 3, 3);
pipScene.add(pipKey);

const pipCharHolder = new THREE.Group();
pipScene.add(pipCharHolder);

let heroChar = null;
let pipChar = null;

createAvatarTexture((tex) => {
  heroChar = buildProceduralCharacter(tex);
  heroCharHolder.add(heroChar);
  maybeLoadGLB(ASSETS.characterGLB, heroChar);

  pipChar = buildProceduralCharacter(tex);
  pipCharHolder.add(pipChar);
});

const ring1 = new THREE.Mesh(
  new THREE.TorusGeometry(1.75, 0.015, 12, 90),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 })
);
ring1.rotation.x = 1.2;
heroScene.add(ring1);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(2.1, 0.012, 12, 90),
  new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.22 })
);
ring2.rotation.set(0.9, 0.45, 0);
heroScene.add(ring2);

const badgeGroup = new THREE.Group();
const orbGeo = new THREE.OctahedronGeometry(0.22, 0);
[0xff6b4a, 0x5eead4, 0xa78bfa].forEach((c, i) => {
  const m = new THREE.Mesh(orbGeo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.2, metalness: 0.55, emissive: c, emissiveIntensity: 0.3 }));
  const a = (i / 3) * Math.PI * 2;
  m.position.set(Math.cos(a) * 1.9, Math.sin(a * 2) * 0.5, Math.sin(a) * 1.2);
  badgeGroup.add(m);
});
heroScene.add(badgeGroup);

const laptopContainer = document.getElementById('laptop-canvas-container');
const lapScene = new THREE.Scene();
const lapCam = new THREE.PerspectiveCamera(32, 245 / 185, 0.1, 50);
lapCam.position.set(0, 1.5, 4.4);
lapCam.lookAt(0, 0.2, 0);

const lapRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
lapRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
lapRenderer.setSize(245, 185);
laptopContainer.appendChild(lapRenderer.domElement);

lapScene.add(new THREE.AmbientLight(0xffffff, 0.8));
const lapLight = new THREE.DirectionalLight(0xf4efe6, 1.8);
lapLight.position.set(3, 4, 4);
lapScene.add(lapLight);

const laptopGroup = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x202330, metalness: 0.72, roughness: 0.28 });
const screenMat = new THREE.MeshStandardMaterial({ color: 0x10131e, emissive: 0xff6b4a, emissiveIntensity: 0.35, roughness: 0.15 });
laptopGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.4), bodyMat));

const lidPivot = new THREE.Group();
lidPivot.position.set(0, 0.05, -0.68);
const lid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.32, 0.08), bodyMat);
lid.position.set(0, 0.66, 0);
lidPivot.add(lid);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.12), screenMat);
screen.position.set(0, 0.66, 0.045);
lidPivot.add(screen);
laptopGroup.add(lidPivot);
laptopGroup.rotation.y = 0.42;
lapScene.add(laptopGroup);
maybeLoadGLB(ASSETS.laptopGLB, laptopGroup);

function resizeAll() {
  const hr = heroContainer.getBoundingClientRect();
  if (hr.width && hr.height) {
    heroCam.aspect = hr.width / hr.height;
    heroCam.updateProjectionMatrix();
    heroRenderer.setSize(hr.width, hr.height);
  }
  const pr = pipContainer.getBoundingClientRect();
  if (pr.width && pr.height) {
    pipCam.aspect = pr.width / pr.height;
    pipCam.updateProjectionMatrix();
    pipRenderer.setSize(pr.width, pr.height);
  }
}
window.addEventListener('resize', resizeAll);
resizeAll();

let targetX = 0;
let targetY = 0;
window.addEventListener('pointermove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const b1 = document.getElementById('badge1');
const b2 = document.getElementById('badge2');
const b3 = document.getElementById('badge3');
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (!isDeckOpen) {
    if (!reducedMotion && heroChar) {
      heroChar.position.y = Math.sin(t * 1.4) * 0.1;
      heroChar.rotation.y += (targetX * 0.45 - heroChar.rotation.y) * 0.06;
      heroChar.rotation.x += (targetY * 0.22 - heroChar.rotation.x) * 0.06;
      heroChar.userData.rightArm.rotation.z = -0.85 + Math.sin(t * 3.0) * 0.18;
      ring1.rotation.z = t * 0.2;
      ring2.rotation.z = -t * 0.16;
      badgeGroup.rotation.y = t * 0.35;

      lidPivot.rotation.x = Math.min(-0.28, -1.5 + t * 0.9);
      laptopGroup.position.y = Math.sin(t * 1.8) * 0.07;

      b1.style.transform = `translate(${targetX * -10}px, ${targetY * -8}px)`;
      b2.style.transform = `translate(${targetX * 12}px, ${targetY * 6}px)`;
      b3.style.transform = `translate(${targetX * -8}px, ${targetY * 10}px)`;
    }
    heroRenderer.render(heroScene, heroCam);
    lapRenderer.render(lapScene, lapCam);
  } else {
    if (!reducedMotion && pipChar) {
      pipChar.position.y = Math.sin(t * 1.8) * 0.06;
      if (pipReactionState === 'wave') {
        pipChar.userData.rightArm.rotation.z = -1.2 + Math.sin(t * 8) * 0.35;
      } else if (pipReactionState === 'point') {
        pipChar.userData.rightArm.rotation.z = -0.5;
        pipChar.rotation.y = -0.35;
      } else {
        pipChar.userData.head.rotation.x = Math.sin(t * 5) * 0.12;
        pipChar.rotation.y = 0;
      }
    }
    pipRenderer.render(pipScene, pipCam);
  }
}
animate();
