import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// === SCene ===
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x5fbfe8, 10, 32);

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
document.body.appendChild(renderer.domElement);

// === Lighting ===
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xfff7e1, 0.9);
directionalLight.position.set(5, 10, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(1024, 1024);
scene.add(directionalLight);

// === Shadows ===
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// === Cube ===
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0x00ff99 });
const cube = new THREE.Mesh(geometry, material);
cube.castShadow = true;
scene.add(cube);

// === Ground ===
const groundGeo = new THREE.PlaneGeometry(100, 100);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x3b444b, // petrol grey
  roughness: 0.4, // smoother (less matte)
  metalness: 0.6, // adds that subtle sheen
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
ground.receiveShadow = true;
scene.add(ground);

// Subtle reflective overlay (gloss)
const reflGeo = new THREE.PlaneGeometry(100, 100);
const reflector = new Reflector(reflGeo, {
  clipBias: 0.003,
  textureWidth: window.innerWidth * window.devicePixelRatio,
  textureHeight: window.innerHeight * window.devicePixelRatio,
  color: 0x3b444b, // petrol tint
});
reflector.material.color = new THREE.Color(0x3b444b);
reflector.material.transparent = true;
reflector.material.opacity = 0.25; // tweak 0.15–0.35
reflector.rotation.x = -Math.PI / 2;
reflector.position.y = -1;
scene.add(reflector);

// === Background (Sky) ===
scene.background = new THREE.Color(0xf5c0ff); // soft lilac-pink
scene.fog = new THREE.Fog(0xf5c0ff, 15, 60);

// === Controls ===
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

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
  const speed = 0.05;
  if (keys.w || keys.ArrowUp) cube.position.z -= speed;
  if (keys.s || keys.ArrowDown) cube.position.z += speed;
  if (keys.a || keys.ArrowLeft) cube.position.x -= speed;
  if (keys.d || keys.ArrowRight) cube.position.x += speed;
}

// === Loop ===
function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  moveCube();
  controls.update();
  renderer.render(scene, camera);
}
animate();
