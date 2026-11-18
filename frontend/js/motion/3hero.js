// js/motion/three-hero.js — import + register cleanup
import { prefersReduced, isLowPower, hasWebGL, onCleanup } from "./core.js";

export async function initHeroFloorball(canvas) {
  if (!canvas || prefersReduced || isLowPower || !hasWebGL()) return;

  let THREE, renderer, scene, camera, ball, frameId;
  let pointer = { x: 0, y: 0 };

  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  } catch { return; }

  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 6);

  const geo = new THREE.IcosahedronGeometry(1.4, 2);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf5f7fb, roughness: 0.35, metalness: 0.1, flatShading: true
  });
  ball = new THREE.Mesh(geo, mat);
  scene.add(ball);

  const dotGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0x0a0e1a });
  const dots = new THREE.InstancedMesh(dotGeo, dotMat, 60);
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  for (let i = 0; i < 60; i++) {
    v.setFromSphericalCoords(
      1.42,
      Math.acos(1 - 2 * (i + 0.5) / 60),
      Math.PI * (1 + Math.sqrt(5)) * i
    );
    m4.makeTranslation(v.x, v.y, v.z);
    dots.setMatrixAt(i, m4);
  }
  ball.add(dots);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0x00e5a0, 2); key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xff4d6d, 1.2); rim.position.set(-4, -2, -3);
  scene.add(key, rim);

  const onPointer = (e) => {
    pointer.x = (e.clientX / innerWidth - 0.5) * 0.6;
    pointer.y = (e.clientY / innerHeight - 0.5) * 0.6;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const clock = new THREE.Clock();
  const tick = () => {
    const t = clock.getElapsedTime();
    ball.rotation.y = t * 0.4 + pointer.x;
    ball.rotation.x = Math.sin(t * 0.3) * 0.2 + pointer.y;
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(tick);
  };
  tick();

  const resize = () => {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    renderer.setSize(nw, nh, false);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", resize);

  // Register teardown with the global registry
  onCleanup(() => {
    cancelAnimationFrame(frameId);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", resize);
    geo.dispose();
    mat.dispose();
    dotGeo.dispose();
    dotMat.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
  });
}