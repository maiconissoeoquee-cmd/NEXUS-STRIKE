import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

const host = document.querySelector('#game-root');
const ui = {
  health: document.querySelector('#health'),
  kills: document.querySelector('#kills'),
  enemies: document.querySelector('#enemies'),
  ammo: document.querySelector('#ammo'),
  status: document.querySelector('#status'),
  toast: document.querySelector('#toast'),
  start: document.querySelector('#start-screen'),
  play: document.querySelector('#play'),
  note: document.querySelector('#loading-note'),
  pad: document.querySelector('#move-pad'),
  stick: document.querySelector('#stick'),
  look: document.querySelector('#look-pad'),
  shoot: document.querySelector('#shoot'),
  reload: document.querySelector('#reload'),
  swap: document.querySelector('#swap')
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9a8a70);
scene.fog = new THREE.Fog(0x9a8a70, 48, 115);
const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.08, 180);
camera.rotation.order = 'YXZ';
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcbd9e3, 0x67513d, 2.0));
const sun = new THREE.DirectionalLight(0xffdfb0, 2.4);
sun.position.set(-24, 42, 17);
scene.add(sun);

const proceduralWorld = new THREE.Group();
scene.add(proceduralWorld);
const colliders = [];
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const mats = {
  sand: new THREE.MeshStandardMaterial({ color: 0x9d8969, roughness: 1 }),
  wall: new THREE.MeshStandardMaterial({ color: 0xb8a17d, roughness: 0.95 }),
  wallDark: new THREE.MeshStandardMaterial({ color: 0x77664f, roughness: 1 }),
  crate: new THREE.MeshStandardMaterial({ color: 0x66513a, roughness: 0.9 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x424b50, roughness: 0.7, metalness: 0.3 }),
  red: new THREE.MeshStandardMaterial({ color: 0x8c3430, roughness: 0.8 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x354c5d, roughness: 0.8 })
};

function addBox(group, width, height, depth, x, y, z, material, solid = true) {
  const mesh = new THREE.Mesh(boxGeo, material);
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y + height / 2, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (solid) colliders.push({ minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2 });
  return mesh;
}

function buildFallbackMap() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), mats.sand);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  proceduralWorld.add(floor);

  addBox(proceduralWorld, 96, 5, 2, 0, 0, -48, mats.wall);
  addBox(proceduralWorld, 96, 5, 2, 0, 0, 48, mats.wall);
  addBox(proceduralWorld, 2, 5, 96, -48, 0, 0, mats.wall);
  addBox(proceduralWorld, 2, 5, 96, 48, 0, 0, mats.wall);

  addBox(proceduralWorld, 2, 3.4, 24, -17, 0, -22, mats.wall);
  addBox(proceduralWorld, 2, 3.4, 24, 17, 0, -22, mats.wall);
  addBox(proceduralWorld, 25, 3.4, 2, 0, 0, -34, mats.wall);
  addBox(proceduralWorld, 2, 3.4, 26, -26, 0, 17, mats.wallDark);
  addBox(proceduralWorld, 2, 3.4, 26, 26, 0, 17, mats.wallDark);
  addBox(proceduralWorld, 16, 3.2, 2, 0, 0, 30, mats.wall);
  addBox(proceduralWorld, 9, 2.2, 2, -30, 0, -4, mats.wall);
  addBox(proceduralWorld, 9, 2.2, 2, 30, 0, -4, mats.wall);

  addBox(proceduralWorld, 4, 2.2, 4, -9, 0, -8, mats.crate);
  addBox(proceduralWorld, 4, 2.2, 4, 9, 0, -8, mats.crate);
  addBox(proceduralWorld, 5, 2.6, 3, -12, 0, 16, mats.metal);
  addBox(proceduralWorld, 5, 2.6, 3, 12, 0, 16, mats.metal);
  addBox(proceduralWorld, 3, 1.7, 3, -3, 0, 8, mats.crate);
  addBox(proceduralWorld, 3, 1.7, 3, 3, 0, 8, mats.crate);
  addBox(proceduralWorld, 7, 2.4, 3, 0, 0, -18, mats.crate);
  addBox(proceduralWorld, 3, 1.8, 3, -34, 0, 26, mats.crate);
  addBox(proceduralWorld, 3, 1.8, 3, 34, 0, 26, mats.crate);
  addBox(proceduralWorld, 4, 1.8, 4, -34, 0, -27, mats.crate);
  addBox(proceduralWorld, 4, 1.8, 4, 34, 0, -27, mats.crate);

  for (let i = 0; i < 8; i++) {
    const x = -40 + i * 11.5;
    addBox(proceduralWorld, 0.2, 2.5, 0.2, x, 0, -43, mats.wallDark, false);
    addBox(proceduralWorld, 0.2, 2.5, 0.2, x, 0, 43, mats.wallDark, false);
  }
}
buildFallbackMap();

const player = { x: 0, y: 0, z: 38, yaw: Math.PI, pitch: 0, health: 100, kills: 0, ammo: 30, reserve: 90, reloading: false };
const keys = Object.create(null);
const moveInput = { x: 0, y: 0 };
const bots = [];
let playing = false;
let weaponMode = 'rifle';
let fireCooldown = 0;
let toastTimer = 0;
let round = 1;
let lastTime = performance.now();
let movePointer = null;
let lookPointer = null;
let lastLook = { x: 0, y: 0 };
let autoFireTimer = 0;
const loader = new GLTFLoader();

function makeGun() {
  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x20272b, metalness: 0.65, roughness: 0.38 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x667279, metalness: 0.8, roughness: 0.25 });
  const grip = new THREE.MeshStandardMaterial({ color: 0x493a2c, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.17, 0.62), dark);
  body.position.set(0, 0, -0.15);
  group.add(body);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 10), steel);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.015, -0.64);
  group.add(barrel);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.3), grip);
  stock.position.set(0, -0.015, 0.28);
  group.add(stock);
  const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.25, 0.16), dark);
  magazine.position.set(0, -0.19, -0.08);
  magazine.rotation.x = -0.12;
  group.add(magazine);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.09), steel);
  sight.position.set(0, 0.11, -0.13);
  group.add(sight);
  group.position.set(0.38, -0.32, -0.68);
  camera.add(group);
  return group;
}
const gunView = makeGun();

function makeKnifeFallback() {
  const group = new THREE.Group();
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.7 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xb5c2c8, metalness: 0.86, roughness: 0.22 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 8), handleMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.08;
  group.add(handle);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.025, 0);
  bladeShape.lineTo(0.025, 0.03);
  bladeShape.lineTo(0.012, 0.47);
  bladeShape.lineTo(-0.012, 0.53);
  bladeShape.lineTo(-0.025, 0);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), bladeMat);
  blade.rotation.x = Math.PI / 2;
  blade.position.set(0, 0, -0.18);
  group.add(blade);
  group.position.set(0.42, -0.31, -0.7);
  camera.add(group);
  return group;
}
const knifeView = makeKnifeFallback();
knifeView.visible = false;

function setToast(message, duration = 1200) {
  ui.toast.textContent = message;
  ui.toast.style.opacity = '1';
  toastTimer = duration;
}

function updateHud() {
  ui.health.textContent = String(Math.max(0, Math.ceil(player.health)));
  ui.kills.textContent = String(player.kills);
  ui.ammo.textContent = weaponMode === 'knife' ? '∞' : String(player.ammo);
  ui.status.textContent = weaponMode === 'knife' ? 'FACA EQUIPADA' : (player.reloading ? 'RECARREGANDO' : 'ÁREA HOSTIL');
  ui.swap.textContent = weaponMode === 'knife' ? 'RIFLE' : 'FACA';
  ui.enemies.textContent = String(bots.filter(bot => bot.alive).length);
}

function makeBot(x, z, index) {
  const root = new THREE.Group();
  const fallback = new THREE.Group();
  root.add(fallback);
  const bodyMat = index % 2 === 0 ? mats.red : mats.blue;
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x252b2d, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb68d6b, roughness: 0.95 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.38), bodyMat);
  torso.position.y = 0.98;
  fallback.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMat);
  head.position.y = 1.55;
  fallback.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.205, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), darkMat);
  helmet.position.y = 1.62;
  fallback.add(helmet);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.25), darkMat);
  leftLeg.position.set(-0.17, 0.29, 0);
  fallback.add(leftLeg);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.17;
  fallback.add(rightLeg);
  const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.56), darkMat);
  rifle.position.set(0.29, 1.05, -0.18);
  fallback.add(rifle);

  const bot = { root, fallback, alive: true, health: 100, attackWait: 0.5 + Math.random(), index, step: Math.random() * 10 };
  root.position.set(x, 0, z);
  root.traverse(object => { if (object.isMesh) object.userData.bot = bot; });
  scene.add(root);
  bots.push(bot);
  return bot;
}

const spawnPoints = [[-20, -25], [20, -25], [-34, 5], [34, 5], [0, -6]];
function resetBots() {
  bots.forEach(bot => scene.remove(bot.root));
  bots.length = 0;
  spawnPoints.forEach((point, index) => makeBot(point[0], point[1], index));
  updateHud();
}
resetBots();

function loadGLB(path) {
  return loader.loadAsync(path).then(result => result.scene);
}

function fitCharacter(model, targetHeight) {
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  if (size.y > 0.001) model.scale.multiplyScalar(targetHeight / size.y);
  const fitted = new THREE.Box3().setFromObject(model);
  model.position.y -= fitted.min.y;
  model.traverse(object => {
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = true;
      object.userData.bot = null;
    }
  });
  return model;
}

async function loadUserAssets() {
  try {
    const response = await fetch('/assets/manifest.json');
    const manifest = response.ok ? await response.json() : {};
    const tasks = [];

    if (manifest.map) {
      tasks.push(loadGLB(manifest.map).then(model => {
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        if (manifest.mapAutoFit && Math.max(size.x, size.z) > 0.001) {
          const scale = (manifest.mapMaxSize || 92) / Math.max(size.x, size.z);
          model.scale.setScalar(scale);
          model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
        }
        model.traverse(object => { if (object.isMesh) { object.castShadow = false; object.receiveShadow = true; } });
        scene.add(model);
        proceduralWorld.visible = false;
        colliders.length = 0;
        setToast('MAPA GLB CARREGADO', 1500);
      }).catch(() => {}));
    }

    const characterPaths = [manifest.botA, manifest.botB].filter(Boolean);
    const characterTasks = characterPaths.map(path => loadGLB(path).then(model => fitCharacter(model, manifest.botHeight || 1.8)).catch(() => null));
    tasks.push(Promise.all(characterTasks).then(models => {
      const templates = models.filter(Boolean);
      if (templates.length) {
        bots.forEach((bot, index) => {
          const template = templates[index % templates.length];
          const model = cloneSkeleton(template);
          model.traverse(object => { if (object.isMesh) object.userData.bot = bot; });
          bot.root.remove(bot.fallback);
          bot.root.add(model);
        });
      }
    }));

    if (manifest.knife) {
      tasks.push(loadGLB(manifest.knife).then(model => {
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        model.scale.setScalar((manifest.knifeScale || 0.7) / maxDim);
        const rotation = manifest.knifeRotation || [0, 0, 0];
        model.rotation.set(rotation[0] || 0, rotation[1] || 0, rotation[2] || 0);
        const fitted = new THREE.Box3().setFromObject(model);
        const center = fitted.getCenter(new THREE.Vector3());
        model.position.sub(center);
        knifeView.clear();
        knifeView.add(model);
      }).catch(() => {}));
    }

    await Promise.all(tasks);
    ui.note.textContent = 'Pronto. Os GLBs presentes foram carregados; os demais usam fallback.';
  } catch (error) {
    ui.note.textContent = 'Pronto. Cenário de fallback ativo.';
  }
}
loadUserAssets();

function chooseWeapon(mode) {
  weaponMode = mode;
  gunView.visible = mode === 'rifle';
  knifeView.visible = mode === 'knife';
  updateHud();
}

function reload() {
  if (!playing || weaponMode === 'knife' || player.reloading || player.ammo >= 30 || player.reserve <= 0) return;
  player.reloading = true;
  updateHud();
  setToast('RECARREGANDO');
  setTimeout(() => {
    const needed = 30 - player.ammo;
    const loaded = Math.min(needed, player.reserve);
    player.ammo += loaded;
    player.reserve -= loaded;
    player.reloading = false;
    updateHud();
  }, 1150);
}

const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
function fire() {
  if (!playing || player.reloading || fireCooldown > 0) return;
  if (weaponMode === 'rifle' && player.ammo <= 0) {
    setToast('SEM MUNIÇÃO — RECARREGUE');
    return;
  }
  fireCooldown = weaponMode === 'knife' ? 0.55 : 0.13;
  if (weaponMode === 'rifle') player.ammo--;

  raycaster.setFromCamera(screenCenter, camera);
  const targets = bots.filter(bot => bot.alive).map(bot => bot.root);
  const intersections = raycaster.intersectObjects(targets, true);
  const hit = intersections.find(item => item.distance <= (weaponMode === 'knife' ? 3.8 : 90));
  if (hit && hit.object.userData.bot) {
    const bot = hit.object.userData.bot;
    bot.health -= weaponMode === 'knife' ? 100 : 34;
    if (bot.health <= 0 && bot.alive) {
      bot.alive = false;
      bot.root.visible = false;
      player.kills++;
      setToast('HOSTIL ELIMINADO', 800);
      const remaining = bots.filter(item => item.alive).length;
      if (remaining === 0) {
        setToast('ÁREA LIMPA — PRÓXIMA RODADA', 1800);
        setTimeout(() => {
          round++;
          player.health = 100;
          player.ammo = 30;
          player.reserve = 90;
          resetBots();
          player.x = 0;
          player.z = 38;
          setToast('RODADA ' + round);
          updateHud();
        }, 1900);
      }
    } else {
      setToast('ALVO ATINGIDO', 350);
    }
  }
  updateHud();
}

function damagePlayer(amount) {
  if (!playing) return;
  player.health = Math.max(0, player.health - amount);
  updateHud();
  if (player.health <= 0) {
    playing = false;
    setToast('VOCÊ FOI ELIMINADO', 2200);
    setTimeout(() => {
      player.health = 100;
      player.x = 0;
      player.z = 38;
      resetBots();
      playing = true;
      setToast('NOVA TENTATIVA');
      updateHud();
    }, 2300);
  }
}

function collides(x, z) {
  const radius = 0.38;
  if (Math.abs(x) > 46 || Math.abs(z) > 46) return true;
  return colliders.some(c => x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ);
}

function updatePlayer(dt) {
  let forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - moveInput.y;
  let strafe = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + moveInput.x;
  const len = Math.hypot(forward, strafe);
  if (len > 1) { forward /= len; strafe /= len; }
  const speed = keys.ShiftLeft ? 7.2 : 5.3;
  const dx = (Math.sin(player.yaw) * forward + Math.cos(player.yaw) * strafe) * speed * dt;
  const dz = (-Math.cos(player.yaw) * forward + Math.sin(player.yaw) * strafe) * speed * dt;
  if (!collides(player.x + dx, player.z)) player.x += dx;
  if (!collides(player.x, player.z + dz)) player.z += dz;
  camera.position.set(player.x, 1.62, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
}

function updateBots(dt) {
  bots.forEach(bot => {
    if (!bot.alive) return;
    const dx = player.x - bot.root.position.x;
    const dz = player.z - bot.root.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 5.5) {
      const speed = 1.3 + (bot.index % 3) * 0.16;
      bot.root.position.x += (dx / Math.max(distance, 0.001)) * speed * dt;
      bot.root.position.z += (dz / Math.max(distance, 0.001)) * speed * dt;
    }
    bot.root.rotation.y = Math.atan2(dx, dz);
    bot.attackWait -= dt;
    if (distance < 16 && bot.attackWait <= 0) {
      bot.attackWait = 1.15 + Math.random() * 0.9;
      if (Math.random() > 0.27) damagePlayer(5 + Math.floor(Math.random() * 5));
    }
    bot.step += dt * 7;
    if (bot.fallback.visible) {
      bot.fallback.position.y = Math.sin(bot.step) * 0.025;
    }
  });
}

function showGame() {
  playing = true;
  ui.start.style.display = 'none';
  if (document.pointerLockElement !== renderer.domElement && matchMedia('(pointer:fine)').matches) {
    renderer.domElement.requestPointerLock?.();
  }
}

ui.play.addEventListener('click', showGame);
ui.swap.addEventListener('click', () => chooseWeapon(weaponMode === 'rifle' ? 'knife' : 'rifle'));
ui.reload.addEventListener('click', reload);
ui.shoot.addEventListener('pointerdown', event => {
  event.preventDefault();
  fire();
  if (!autoFireTimer) autoFireTimer = window.setInterval(fire, 160);
});
function stopAutoFire() {
  if (autoFireTimer) window.clearInterval(autoFireTimer);
  autoFireTimer = 0;
}
['pointerup', 'pointercancel', 'pointerleave'].forEach(name => ui.shoot.addEventListener(name, stopAutoFire));

window.addEventListener('keydown', event => {
  keys[event.code] = true;
  if (event.code === 'KeyR') reload();
  if (event.code === 'Digit1') chooseWeapon('rifle');
  if (event.code === 'Digit2') chooseWeapon('knife');
  if (event.code === 'Space') event.preventDefault();
});
window.addEventListener('keyup', event => { keys[event.code] = false; });
renderer.domElement.addEventListener('click', () => {
  if (playing && matchMedia('(pointer:fine)').matches && document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock?.();
  } else if (playing && matchMedia('(pointer:fine)').matches) fire();
});
document.addEventListener('mousemove', event => {
  if (document.pointerLockElement === renderer.domElement && playing) {
    player.yaw -= event.movementX * 0.0022;
    player.pitch = THREE.MathUtils.clamp(player.pitch - event.movementY * 0.002, -1.35, 1.35);
  }
});

ui.pad.addEventListener('pointerdown', event => {
  movePointer = event.pointerId;
  ui.pad.setPointerCapture(event.pointerId);
  updateJoystick(event);
});
ui.pad.addEventListener('pointermove', event => { if (movePointer === event.pointerId) updateJoystick(event); });
function releaseJoystick(event) {
  if (movePointer !== event.pointerId) return;
  movePointer = null;
  moveInput.x = 0;
  moveInput.y = 0;
  ui.stick.style.transform = 'translate(-50%,-50%)';
}
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => ui.pad.addEventListener(name, releaseJoystick));
function updateJoystick(event) {
  const rect = ui.pad.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const max = rect.width * 0.34;
  let dx = event.clientX - cx;
  let dy = event.clientY - cy;
  const length = Math.hypot(dx, dy);
  if (length > max) { dx = dx / length * max; dy = dy / length * max; }
  moveInput.x = dx / max;
  moveInput.y = dy / max;
  ui.stick.style.transform = 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px))';
}

ui.look.addEventListener('pointerdown', event => {
  if (!playing) return;
  lookPointer = event.pointerId;
  lastLook = { x: event.clientX, y: event.clientY };
  ui.look.setPointerCapture(event.pointerId);
});
ui.look.addEventListener('pointermove', event => {
  if (lookPointer !== event.pointerId) return;
  const dx = event.clientX - lastLook.x;
  const dy = event.clientY - lastLook.y;
  lastLook = { x: event.clientX, y: event.clientY };
  player.yaw -= dx * 0.0042;
  player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.0037, -1.35, 1.35);
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => ui.look.addEventListener(name, event => {
  if (lookPointer === event.pointerId) lookPointer = null;
}));

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
}
window.addEventListener('resize', resize);

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  if (fireCooldown > 0) fireCooldown -= dt;
  if (toastTimer > 0) {
    toastTimer -= dt * 1000;
    if (toastTimer <= 0) ui.toast.style.opacity = '0';
  }
  if (playing) {
    updatePlayer(dt);
    updateBots(dt);
  }
  renderer.render(scene, camera);
}
updateHud();
requestAnimationFrame(animate);
