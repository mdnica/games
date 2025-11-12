import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// --- Movement physics ---
let velocity = new THREE.Vector3(0, 0, 0);
const ACCELERATION = 0.06;
const FRICTION = 0.88;

// --- Camera follow ---
const CAMERA_OFFSET = new THREE.Vector3(0, 3, 6);
const CAMERA_LERP = 0.08;

// === Scene ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0d5ff); // soft lilac-pink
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

// === Cube ===
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0x00ff99 });
const cube = new THREE.Mesh(geometry, material);
cube.castShadow = true;
scene.add(cube);

// === Creature ===
const creatureGeo = new THREE.SphereGeometry(0.5, 32, 32);
const creatureMat = new THREE.MeshStandardMaterial({
  color: 0xaaf0d1, //pastel minty green
  emissive: 0x66ffc2, // soft inner glow
  emissiveIntensity: 0.3,
  roughness: 0.4,
  metalness: 0.1,
});
const creature = new THREE.Mesh(creatureGeo, creatureMat);
creature.position.set(2, 0.3, 0); // start near cube
scene.add(creature);

// === Wavy Petrol Ground ===
const groundGeo = new THREE.PlaneGeometry(100, 100, 100, 100);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x2f3640, // petrol grey
  roughness: 0.8,
  metalness: 0.3,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
ground.receiveShadow = true;
scene.add(ground);

// === Wave Animation Variables ===
let waveTime = 0;
const waveSpeed = 0.015;
const waveAmplitude = 0.15;

function animateWaves() {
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
}

// === Resize Handling ===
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
  cube.position.y = 0; // keep it visually on the ground
}

// === Creature motion variables ===
let hoverTime = 0;
const hoverSpeed = 0.02; // how fast it moves up/down
const hoverHeight = 0.3; // how high it hovers
const pulseSpeed = 0.015; //breathing speed
const pulseScale = 0.05; //how much it scales

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  moveCube();
  animateWaves();

  // === Creature hover and breathing ===
  hoverTime += hoverSpeed;
  creature.position.y = Math.sin(hoverTime) * hoverHeight + 0.3;

  // soft scale pulse

  const scale = 1 + Math.sin(hoverTime * 2) * pulseScale;
  creature.scale.set(scale, scale, scale);

  // follow cube slowly
  creature.position.lerp(
    new THREE.Vector3(
      cube.position.x + 2,
      creature.position.y,
      cube.position.z
    ),
    0.02
  );

  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  // Smooth camera follow
  const targetPos = cube.position.clone().add(CAMERA_OFFSET);
  camera.position.lerp(targetPos, CAMERA_LERP);
  camera.lookAt(cube.position.x, cube.position.y + 0.5, cube.position.z);

  renderer.render(scene, camera);
}

animate();
