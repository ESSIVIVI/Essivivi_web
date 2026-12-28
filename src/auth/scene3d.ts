import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Scène décorative de la page de connexion : bouteilles, glaçons et bulles, entièrement générés par le code. */

const PROFILE: Array<[number, number]> = [
  [0, -1.5], [0.46, -1.5], [0.55, -1.38], [0.55, 0.35], [0.5, 0.6], [0.3, 0.92], [0.2, 1.12], [0.19, 1.45], [0.23, 1.48], [0, 1.48],
];

function labelTexture(title: string, subtitle: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fbf7ec";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 238, 1024, 18);
  ctx.textAlign = "center";
  // Deux fois le motif : la marque reste visible pendant la rotation.
  for (const x of [256, 768]) {
    ctx.font = "800 82px 'Bricolage Grotesque Variable', sans-serif";
    ctx.fillText(title, x, 138);
    ctx.font = "600 34px 'Bricolage Grotesque Variable', sans-serif";
    ctx.fillText(subtitle, x, 196);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function bottle(glass: string, cap: string, label: THREE.Texture) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), 64),
    new THREE.MeshPhysicalMaterial({ color: glass, metalness: 0.15, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.88 }),
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.558, 0.558, 0.78, 64, 1, true),
    new THREE.MeshStandardMaterial({ map: label, roughness: 0.6 }),
  );
  band.position.y = -0.5;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 40), new THREE.MeshStandardMaterial({ color: cap, metalness: 0.3, roughness: 0.45 }));
  top.position.y = 1.55;
  group.add(body, band, top);
  return group;
}

/** Démarre l'animation dans `host` et renvoie la fonction de nettoyage. */
export function startScene(host: HTMLElement): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0.2, 9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  const key = new THREE.DirectionalLight("#ffffff", 2);
  key.position.set(4, 5, 6);
  const rim = new THREE.PointLight("#5dffa6", 30);
  rim.position.set(-4, 1, -2);
  scene.add(key, rim);

  const stage = new THREE.Group();
  scene.add(stage);

  const bottles = [
    { model: bottle("#2b8c55", "#141414", labelTexture("ESSIVIVI", "BOISSONS", "#146c3b")), x: 0, y: 0, z: 0.6, s: 1.15 },
    { model: bottle("#0f522d", "#141414", labelTexture("JUS", "PUR FRUIT", "#146c3b")), x: -1.6, y: -0.25, z: -0.5, s: 0.95 },
    { model: bottle("#b8dfc7", "#146c3b", labelTexture("EAU", "MINÉRALE", "#146c3b")), x: 1.6, y: -0.2, z: -0.4, s: 0.98 },
  ];
  for (const item of bottles) {
    item.model.position.set(item.x, item.y, item.z);
    item.model.scale.setScalar(item.s);
    stage.add(item.model);
  }

  const ice = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.45 });
  const cubes = ([[-2.3, 1.5, -0.5], [2.4, 1.2, 0], [-1.1, -1.9, 1.4], [1.5, -1.8, 1.2], [0.9, 2.1, -1]] as const).map(([x, y, z], i) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), ice);
    cube.position.set(x, y, z);
    cube.rotation.set(i, i * 2, 0);
    stage.add(cube);
    return cube;
  });

  const bubbleGeometry = new THREE.SphereGeometry(1, 16, 16);
  const bubbleMaterial = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0, metalness: 0.4, transparent: true, opacity: 0.5 });
  const bubbles = Array.from({ length: 45 }, (_, i) => {
    const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
    bubble.scale.setScalar(0.02 + ((i * 37) % 10) / 140);
    bubble.position.set((((i * 71) % 100) / 100) * 7 - 3.5, (((i * 43) % 100) / 100) * 7 - 3.5, (((i * 29) % 100) / 100) * 3 - 2);
    scene.add(bubble);
    return bubble;
  });

  const pointer = { x: 0, y: 0 };
  const onMove = (event: PointerEvent) => {
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener("pointermove", onMove);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Recule la caméra quand le cadre est étroit pour garder les trois bouteilles visibles.
    camera.position.z = Math.max(8.5, 8.5 / Math.min(camera.aspect, 1));
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timer = new THREE.Timer();
  if (!still) {
    renderer.setAnimationLoop((timestamp) => {
      timer.update(timestamp);
      const t = timer.getElapsed();
      const dt = timer.getDelta();
      bottles.forEach((item, i) => {
        item.model.position.y = item.y + Math.sin(t * 1.1 + i * 2) * 0.14;
        item.model.rotation.y = t * 0.45 + i;
        item.model.rotation.z = Math.sin(t * 0.6 + i * 1.7) * 0.07 - item.x * 0.06;
      });
      cubes.forEach((cube, i) => {
        cube.rotation.x += dt * (0.3 + i * 0.07);
        cube.rotation.y += dt * 0.4;
      });
      bubbles.forEach((bubble, i) => {
        bubble.position.y += dt * (0.25 + (i % 5) * 0.09);
        if (bubble.position.y > 3.8) bubble.position.y = -3.8;
      });
      stage.rotation.y += (pointer.x * 0.5 - stage.rotation.y) * 0.04;
      stage.rotation.x += (pointer.y * 0.2 - stage.rotation.x) * 0.04;
      renderer.render(scene, camera);
    });
  }

  return () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    window.removeEventListener("pointermove", onMove);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const material = object.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.dispose();
    });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
