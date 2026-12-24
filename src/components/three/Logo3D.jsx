import React from 'react';
import { useThreeStage } from './useThreeStage';

const SYMBOL = '/brand/saifurhub-symbol-orange.svg';
const ORANGE = '#F97316';

// The orange S-arrow, extruded into 3D. It turns slowly and leans toward
// the mouse. Until three.js is ready (or on phones / reduced motion) the
// flat symbol shows instead, so the space is never empty.
const build = async ({ THREE, el, isVisible, onReady }) => {
  const { SVGLoader } = await import('three/examples/jsm/loaders/SVGLoader.js');
  const svg = await new SVGLoader().loadAsync(SYMBOL);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // light: soft fill, warm key, cool rim so the edges read
  scene.add(new THREE.HemisphereLight(0xfff3e6, 0x1b120a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc8a0, 1.4);
  rim.position.set(-5, -2, -3);
  scene.add(rim);

  // geometry from the logo's one path
  const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 320,
    bevelEnabled: true,
    bevelThickness: 40,
    bevelSize: 22,
    bevelSegments: 6,
    curveSegments: 24,
  });
  geo.center();
  geo.computeBoundingBox();
  const size = new THREE.Vector3();
  geo.boundingBox.getSize(size);
  const s = 3.4 / Math.max(size.x, size.y);
  const mat = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.38, metalness: 0.15 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(s, -s, s); // SVG y points down
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  const mouse = { x: 0, y: 0 };
  const onMove = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let raf = 0;
  let first = true;
  const clock = new THREE.Clock();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!isVisible()) return;
    const t = clock.getElapsedTime();
    const ty = Math.sin(t * 0.45) * 0.45 + mouse.x * 0.35;
    const tx = Math.sin(t * 0.3) * 0.08 + mouse.y * 0.22;
    group.rotation.y += (ty - group.rotation.y) * 0.05;
    group.rotation.x += (tx - group.rotation.x) * 0.05;
    group.position.y = Math.sin(t * 0.8) * 0.06;
    renderer.render(scene, camera);
    if (first) { first = false; onReady(); }
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener('pointermove', onMove);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
};

const Logo3D = ({ className = '' }) => {
  const { mount, ready } = useThreeStage(build, { minWidth: 1280 });
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <img
        src={SYMBOL}
        alt=""
        width="400"
        height="380"
        className={`absolute inset-[18%] w-[64%] h-[64%] object-contain transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
      />
      <div ref={mount} className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
};

export default Logo3D;
