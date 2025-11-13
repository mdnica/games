import * as THREE from "three";

// --- Movement physics ---
let velocity = new THREE.Vector3(0, 0, 0);
const ACCELERATION = 0.06;
const FRICTION = 0.88;

// --- Camera follow ---
const CAMERA_OFFSET = new THREE.Vector3(0, 3, 6);
const CAMERA_LERP = 0.08;

// === Scene ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0d5ff); // lilac sky
scene.fog = new THREE.Fog(0xf0d5ff, 20, 60);

// === Camera ===
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(4, 3, 6);

// === Renderer ===
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// === Lights ===
const hemiLight = new THREE.HemisphereLight(0xffeafc, 0x222233, 0.6);
scene.add(hemiLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
directionalLight.position.set(5, 10, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
scene.add(directionalLight);

// === Cube (The Infamous Green) ===
const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
const cubeMat = new THREE.MeshStandardMaterial({ color: 0x00ff99 });
const cube = new THREE.Mesh(cubeGeo, cubeMat);
cube.castShadow = true;
scene.add(cube);

// === Tiny Creature ===
const creatureGeo = new THREE.SphereGeometry(0.5, 32, 32);
const creatureMat = new THREE.MeshStandardMaterial({
  color: 0xaaf0d1, // mint
  emissive: 0x66ffc2,
  emissiveIntensity: 0.3,
  roughness: 0.4,
  metalness: 0.1,
});
const creature = new THREE.Mesh(creatureGeo, creatureMat);
creature.position.set(2, 0.3, 0);
creature.castShadow = true;
scene.add(creature);

// === Creature Eyes ===
const eyeGeo = new THREE.SphereGeometry(0.08, 16, 16);
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000 });

const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
eyeL.position.set(0.15, 0.1, 0.45);
creature.add(eyeL);

const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
eyeR.position.set(-0.15, 0.1, 0.45);
creature.add(eyeR);

// === Blinking Variables ===
let blinkTime = 0;
let isBlinking = false;
let blinkDuration = 8;

// === Wavy Petrol Ground ===
const groundGeo = new THREE.PlaneGeometry(100, 100, 100, 100);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x2f3640,
  roughness: 0.8,
  metalness: 0.3,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
ground.receiveShadow = true;
scene.add(ground);

let waveTime = 0;
const waveSpeed = 0.015;
const waveAmplitude = 0.15;

// === Floating Islands ===
const islands = [];
const islandCount = 6;
const islandRadius = 12;

for (let i = 0; i < islandCount; i++) {
  const geo = new THREE.CylinderGeometry(2.5, 3, 0.6, 32);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfad7ff, // pastel violet
    roughness: 0.7,
    metalness: 0.1,
  });
  const island = new THREE.Mesh(geo, mat);
  island.castShadow = true;
  island.receiveShadow = true;

  const angle = (i / islandCount) * Math.PI * 2;
  island.position.set(
    Math.cos(angle) * islandRadius,
    -0.2,
    Math.sin(angle) * islandRadius
  );

  scene.add(island);
  islands.push(island);
}

let islandWave = 0;

// === Resize ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// === Movement ===
const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
};

window.addEventListener("keydown", (e) => {
  if (e.key in keys) keys[e.key] = true;
});
window.addEventListener("keyup", (e) => {
  if (e.key in keys) keys[e.key] = false;
});

function moveCube() {
  if (keys.w || keys.ArrowUp) velocity.z -= ACCELERATION;
  if (keys.s || keys.ArrowDown) velocity.z += ACCELERATION;
  if (keys.a || keys.ArrowLeft) velocity.x -= ACCELERATION;
  if (keys.d || keys.ArrowRight) velocity.x += ACCELERATION;

  velocity.multiplyScalar(FRICTION);

  cube.position.add(velocity);
  cube.position.y = 0;
}

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  moveCube();

  // Wave ground
  const pos = ground.geometry.attributes.position;
  const count = pos.count;
  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(
      i,
      Math.sin(x * 0.3 + waveTime) *
        Math.cos(y * 0.3 + waveTime) *
        waveAmplitude
    );
  }
  pos.needsUpdate = true;
  ground.geometry.computeVertexNormals();
  waveTime += waveSpeed;

  // Floating islands
  islandWave += 0.01;
  islands.forEach((island, i) => {
    const offset = (i / islands.length) * Math.PI * 2;
    island.position.y = -0.2 + Math.sin(islandWave + offset) * 0.3;
  });

  // Creature hover & breathing
  creature.position.y = Math.sin(waveTime * 2) * 0.25 + 0.3;
  const scale = 1 + Math.sin(waveTime * 4) * 0.05;
  creature.scale.set(scale, scale, scale);

  // Blinking
  blinkTime++;
  if (!isBlinking && Math.random() < 0.002) {
    isBlinking = true;
    blinkTime = 0;
  }
  if (isBlinking) {
    const t = blinkTime / blinkDuration;
    const blinkScale = THREE.MathUtils.lerp(1, 0.1, Math.sin(t * Math.PI));
    eyeL.scale.y = blinkScale;
    eyeR.scale.y = blinkScale;
    if (t >= 1) {
      isBlinking = false;
      eyeL.scale.y = 1;
      eyeR.scale.y = 1;
    }
  }

  // Creature follows cube
  creature.position.x = THREE.MathUtils.lerp(
    creature.position.x,
    cube.position.x + 2,
    0.02
  );
  creature.position.z = THREE.MathUtils.lerp(
    creature.position.z,
    cube.position.z,
    0.02
  );

  // Camera follow
  const targetPos = cube.position.clone().add(CAMERA_OFFSET);
  camera.position.lerp(targetPos, CAMERA_LERP);
  camera.lookAt(cube.position.x, cube.position.y + 0.5, cube.position.z);

  // Cube idle spin
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  renderer.render(scene, camera);
}

animate();
