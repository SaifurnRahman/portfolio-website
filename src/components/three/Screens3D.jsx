import React from 'react';
import { useThreeStage } from './useThreeStage';

// A website and three reels floating in space. They drift on their own and
// tilt as the section scrolls past. Phones and reduced motion see the still
// layout (`fallback`) instead.
const SITE = '/studio/3d-site.webp';
const PHONES = ['/studio/3d-phone-speaker.webp', '/studio/3d-phone-podcast.webp', '/studio/3d-phone-gym.webp'];

const roundedRect = (THREE, w, h, r) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

// ShapeGeometry with UVs spread over its bounding box, so a texture fills it.
const card = (THREE, w, h, r) => {
  const g = new THREE.ShapeGeometry(roundedRect(THREE, w, h, r), 12);
  const uv = g.attributes.uv;
  const pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
};

const build = async ({ THREE, el, isVisible, onReady }) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const loader = new THREE.TextureLoader();
  const tex = (url) =>
    loader.loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    });
  const [siteTex, ...phoneTex] = await Promise.all([tex(SITE), ...PHONES.map(tex)]);

  const disposables = [];
  const device = (map, w, h, r, bezel) => {
    const g = new THREE.Group();
    const frameGeo = card(THREE, w + bezel * 2, h + bezel * 2, r + bezel);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x1b120a });
    const edgeGeo = card(THREE, w + bezel * 2 + 0.03, h + bezel * 2 + 0.03, r + bezel + 0.015);
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0x3a2f27 });
    const screenGeo = card(THREE, w, h, r);
    const screenMat = new THREE.MeshBasicMaterial({ map });
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.position.z = -0.02;
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.01;
    g.add(edge, new THREE.Mesh(frameGeo, frameMat), screen);
    disposables.push(frameGeo, frameMat, edgeGeo, edgeMat, screenGeo, screenMat);
    return g;
  };

  const site = device(siteTex, 6.4, 4, 0.12, 0.1);
  site.position.set(-1.2, 0.2, -0.6);
  const phones = phoneTex.map((t) => device(t, 1.5, 2.7, 0.18, 0.07));
  phones[0].position.set(2.2, -0.35, 0.8);
  phones[1].position.set(3.6, 0.35, 0.2);
  phones[2].position.set(4.9, -0.2, -0.4);
  const rig = new THREE.Group();
  rig.add(site, ...phones);
  rig.position.x = -0.9;
  scene.add(rig);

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

  // scroll progress through the section: -1 (below) .. 1 (above)
  const progress = () => {
    const r = el.getBoundingClientRect();
    const mid = r.top + r.height / 2;
    return Math.max(-1, Math.min(1, (window.innerHeight / 2 - mid) / window.innerHeight));
  };

  let raf = 0;
  let first = true;
  const clock = new THREE.Clock();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!isVisible()) return;
    const t = clock.getElapsedTime();
    const p = progress();
    rig.rotation.y += (-0.32 + p * 0.28 - rig.rotation.y) * 0.06;
    rig.rotation.x += (0.08 - p * 0.12 - rig.rotation.x) * 0.06;
    site.position.y = 0.2 + Math.sin(t * 0.6) * 0.06;
    phones.forEach((ph, i) => {
      ph.position.y = [-0.35, 0.35, -0.2][i] + Math.sin(t * 0.8 + i * 1.7) * 0.12;
      ph.rotation.z = Math.sin(t * 0.5 + i) * 0.03;
    });
    renderer.render(scene, camera);
    if (first) { first = false; onReady(); }
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    disposables.forEach((d) => d.dispose());
    [siteTex, ...phoneTex].forEach((t) => t.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
};

const Screens3D = ({ className = '', fallback }) => {
  const { mount, ready, enabled } = useThreeStage(build, { minWidth: 1024 });
  return (
    <div className={`relative ${className}`}>
      {(!enabled || !ready) && fallback}
      {enabled && (
        <div
          ref={mount}
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
};

export default Screens3D;
