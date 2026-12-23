// Our own 3D rack scene, built from the device list with three.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const U = 0.04445; // one rack unit, metres
const RACK_W = 0.482; // 19 inch
const CAB_W = 0.62;
const CAB_D = 0.86;
const WALL = 0.018;
const BASE = 0.08;

const CABLE_COLORS = {
  blue: 0x2f7bff, gray: 0x7f8c9b, yellow: 0xf2b21c, orange: 0xff8a1f, purple: 0xa24bff, red: 0xe0392b,
};

function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const FACE = {
  patch: { base: '#2b3138', port: '#0f1316', rows: 2 },
  switch48: { base: '#d5d9dd', port: '#20262c', rows: 2 },
  switch24: { base: '#cfd3d7', port: '#262c33', rows: 2 },
  appliance: { base: '#e4e7ea', port: '#2a3036', rows: 1 },
  mini: { base: '#1d2227', port: '#0d1114', rows: 1 },
  dark: { base: '#12161a', port: '#0b0e10', rows: 1 },
  ups: { base: '#0f1215', port: '#0b0e10', rows: 0 },
};

// Port layout in face-local normalised coordinates (x across, y down, 0..1).
export function portLayout(device) {
  const n = device.ports;
  if (!n) return [];
  const f = FACE[device.kind] || FACE.dark;
  const rows = f.rows || 1;
  const perRow = Math.ceil(n / rows);
  const x0 = device.shelf ? 0.08 : 0.07;
  const x1 = device.shelf ? 0.92 : 0.93;
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    out.push({ x: x0 + (x1 - x0) * ((c + 0.5) / perRow), y: rows === 1 ? 0.56 : 0.3 + 0.4 * r });
  }
  return out;
}

function faceTexture(device, connected) {
  const f = FACE[device.kind] || FACE.dark;
  const w = 1024;
  const h = Math.max(64, 64 * device.h);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = f.base; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, 0, w, 3);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h - 3, w, 3);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  [18, w - 18].forEach((x) => { g.beginPath(); g.arc(x, h / 2, 5, 0, 7); g.fill(); });
  const ports = portLayout(device);
  const perRow = ports.length ? Math.ceil(ports.length / (f.rows || 1)) : 1;
  const pw = Math.min(26, (w * 0.86) / perRow - 4);
  ports.forEach((p, i) => {
    const x = p.x * w;
    const y = p.y * h;
    g.fillStyle = f.port;
    g.fillRect(x - pw / 2, y - 10, pw, 20);
    g.fillStyle = connected.has(i + 1) ? '#3ef07c' : 'rgba(120,130,140,0.35)';
    g.fillRect(x - pw / 2 + 2, y - 17, pw - 4, 4);
  });
  if (device.kind === 'ups') {
    g.fillStyle = '#1a1f24';
    for (let i = 0; i < 36; i++) g.fillRect(380 + i * 14, h * 0.4, 6, h * 0.3);
    g.fillStyle = '#3ef07c'; g.fillRect(70, h * 0.45, 8, 8);
  }
  if (device.kind === 'dark' || device.kind === 'appliance') {
    g.fillStyle = device.kind === 'dark' ? '#323a42' : '#9aa3ab';
    g.font = '600 18px sans-serif';
    g.fillText(device.name.toUpperCase().slice(0, 24), 40, 24);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function railTexture(heightU) {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32 * heightU;
  const g = c.getContext('2d');
  g.fillStyle = '#0a1730'; g.fillRect(0, 0, 32, c.height);
  g.fillStyle = '#02060f';
  for (let i = 0; i < heightU; i++) for (let k = 0; k < 3; k++) g.fillRect(12, i * 32 + 4 + k * 10, 8, 5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#d2dff0'); gr.addColorStop(0.5, '#dbe6f3'); gr.addColorStop(1, '#e1eaf5');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createRackScene(container, rack, handlers = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = skyTexture();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xaab6c6, 2.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 3.5, 3);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xb9d0ff, 0.7);
  fill.position.set(-3, 1.5, 2);
  scene.add(fill);

  const rackH = rack.size * U;
  const cabH = rackH + BASE + 0.06;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0xdbe6f3 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const grid = new THREE.GridHelper(24, 48, 0xffffff, 0xffffff);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.position.y = 0.002;
  scene.add(grid);

  const root = new THREE.Group();
  scene.add(root);

  const shellMat = new THREE.MeshStandardMaterial({ color: 0x0a1a33, roughness: 0.55, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x050d1c, roughness: 0.8, metalness: 0.1 });
  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  };
  box(WALL, cabH, CAB_D, shellMat, -CAB_W / 2 + WALL / 2, cabH / 2, 0);
  box(WALL, cabH, CAB_D, shellMat, CAB_W / 2 - WALL / 2, cabH / 2, 0);
  box(CAB_W, WALL, CAB_D, shellMat, 0, cabH - WALL / 2, 0);
  box(CAB_W, cabH, WALL, darkMat, 0, cabH / 2, -CAB_D / 2 + WALL / 2);
  box(CAB_W, BASE, CAB_D + 0.02, darkMat, 0, BASE / 2, 0.01);
  box(CAB_W - 0.03, 0.01, CAB_D - 0.03, darkMat, 0, BASE + 0.005, 0);
  const railMat = new THREE.MeshStandardMaterial({ map: railTexture(rack.size), roughness: 0.6, metalness: 0.2 });
  const railZ = CAB_D / 2 - 0.1;
  [-1, 1].forEach((s) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, rackH, 0.012), railMat);
    r.position.set(s * (RACK_W / 2 + 0.012), BASE + rackH / 2, railZ);
    root.add(r);
  });
  const yOfU = (u) => BASE + (u - 1) * U;

  const meshes = [];
  const byId = new Map();
  const cableMap = new Map();
  rack.devices.forEach((d) => cableMap.set(d.id, new Set()));
  rack.cables.forEach(([a, pa, b, pb]) => {
    cableMap.get(a)?.add(pa);
    cableMap.get(b)?.add(pb);
  });

  rack.devices.forEach((d) => {
    const depth = d.shelf ? 0.2 : d.kind === 'dark' || d.kind === 'ups' ? 0.5 : 0.36;
    const hh = d.h * U - 0.004;
    let w = RACK_W - 0.004;
    let cx = 0;
    if (d.shelf) {
      const group = rack.devices.filter((x) => x.shelf && x.u === d.u);
      const slot = RACK_W / group.length;
      w = slot - 0.014;
      cx = -RACK_W / 2 + slot * (group.indexOf(d) + 0.5);
    }
    const frontMat = new THREE.MeshStandardMaterial({ map: faceTexture(d, cableMap.get(d.id)), roughness: 0.6, metalness: 0.0 });
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x1a2027, roughness: 0.6, metalness: 0.4 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, hh, depth), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
    mesh.position.set(cx, yOfU(d.u) + hh / 2 + 0.002, railZ + 0.006 - depth / 2);
    mesh.userData = { device: d, w, hh, depth, frontZ: railZ + 0.006, cx };
    root.add(mesh);
    meshes.push(mesh);
    byId.set(d.id, mesh);
    if (d.shelf && !root.getObjectByName(`shelf-${d.u}`)) {
      const p = box(RACK_W, 0.004, 0.3, darkMat, 0, yOfU(d.u) - 0.002, railZ - 0.1);
      p.name = `shelf-${d.u}`;
    }
  });

  const portWorld = (devId, portNo) => {
    const mesh = byId.get(devId);
    if (!mesh) return null;
    const layout = portLayout(mesh.userData.device);
    const p = layout[(portNo - 1) % Math.max(layout.length, 1)] || { x: 0.5, y: 0.5 };
    const { w, hh, frontZ, cx } = mesh.userData;
    return new THREE.Vector3(cx - w / 2 + p.x * w, mesh.position.y + hh / 2 - p.y * hh, frontZ + 0.004);
  };

  const cableGroup = new THREE.Group();
  root.add(cableGroup);
  const rand = rng(11);
  const cableMeshes = [];
  rack.cables.forEach(([a, pa, b, pb, color], i) => {
    const p0 = portWorld(a, pa);
    const p1 = portWorld(b, pb);
    if (!p0 || !p1) return;
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.z += 0.03 + rand() * 0.05;
    mid.x += (rand() - 0.5) * 0.12;
    const c0 = p0.clone(); c0.z += 0.05;
    const c1 = p1.clone(); c1.z += 0.05;
    const curve = new THREE.CatmullRomCurve3([p0, c0, mid, c1, p1], false, 'catmullrom', 0.5);
    const mat = new THREE.MeshStandardMaterial({ color: CABLE_COLORS[color] || 0x2f7bff, roughness: 0.5, metalness: 0.05, transparent: true });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.0042, 6, false), mat);
    tube.userData = { cable: { a, pa, b, pb, color, i } };
    cableGroup.add(tube);
    cableMeshes.push(tube);
    [p0, p1].forEach((p) => {
      const plug = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 0.02), new THREE.MeshStandardMaterial({ color: 0x1b2230 }));
      plug.position.copy(p).add(new THREE.Vector3(0, 0, 0.008));
      cableGroup.add(plug);
    });
  });

  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
    new THREE.LineBasicMaterial({ color: 0x63b3f0 }),
  );
  outline.visible = false;
  root.add(outline);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.8;
  controls.maxDistance = 9;
  controls.maxPolarAngle = Math.PI * 0.495;
  const target = new THREE.Vector3(-0.12, BASE + rackH * 0.47, 0);
  let anim = null;

  const fitDistance = () => {
    const aspect = Math.max(camera.aspect, 0.2);
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const dH = (cabH * 1.22) / 2 / t;
    const dW = ((CAB_W + 0.5) * 1.5) / 2 / (t * aspect);
    return Math.max(dH, dW);
  };
  const setPose = (name, animate) => {
    const dir = name === 'front'
      ? new THREE.Vector3(0, 0.03, 1).normalize()
      : (camera.aspect < 0.7 ? new THREE.Vector3(0.5, 0.09, 0.85) : new THREE.Vector3(0.42, 0.09, 0.9)).normalize();
    const tg = target.clone();
    if (camera.aspect < 0.7) tg.x -= 0.04;
    const to = tg.clone().add(dir.multiplyScalar(fitDistance()));
    if (animate) {
      anim = { from: camera.position.clone(), to, t: 0, fromT: controls.target.clone(), toT: tg };
    } else {
      anim = null;
      camera.position.copy(to);
      controls.target.copy(tg);
      controls.update();
    }
  };

  let xray = false;
  const applyXray = () => {
    meshes.forEach((m) => m.material.forEach((mt) => { mt.transparent = xray; mt.opacity = xray ? 0.45 : 1; mt.depthWrite = !xray; mt.needsUpdate = true; }));
    [shellMat, darkMat].forEach((m) => { m.transparent = xray; m.opacity = xray ? 0.22 : 1; m.depthWrite = !xray; m.needsUpdate = true; });
  };

  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const pick = (ev) => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    if (!hit) return null;
    const m = hit.object;
    const d = m.userData.device;
    let port = null;
    if (hit.face && hit.face.normal.z > 0.9) {
      const local = m.worldToLocal(hit.point.clone());
      const nx = (local.x + m.userData.w / 2) / m.userData.w;
      const ny = 0.5 - local.y / m.userData.hh;
      let best = -1;
      let bd = 0.05;
      portLayout(d).forEach((p, i) => {
        const dd = Math.hypot((p.x - nx) * (m.userData.w / m.userData.hh) * 0.35, p.y - ny);
        if (dd < bd) { bd = dd; best = i; }
      });
      if (best >= 0) port = best + 1;
    }
    return { device: d, port };
  };
  let downAt = null;
  const el = renderer.domElement;
  const onMove = (ev) => {
    if (ev.buttons) { handlers.onHover?.(null); return; }
    const h = pick(ev);
    handlers.onHover?.(h, ev);
    el.style.cursor = h ? 'pointer' : 'grab';
  };
  const onLeave = () => handlers.onHover?.(null);
  const onDown = (ev) => { downAt = { x: ev.clientX, y: ev.clientY }; };
  const onUp = (ev) => {
    if (!downAt) return;
    const moved = Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y);
    downAt = null;
    if (moved < 5) { const h = pick(ev); handlers.onSelect?.(h ? h.device.id : null); }
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);

  let inited = false;
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, true);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!inited) { inited = true; setPose('angle', false); }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let raf = 0;
  let last = performance.now();
  let disposed = false;
  const tick = (now) => {
    if (disposed) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 0.6);
      const e = 1 - (1 - anim.t) ** 3;
      camera.position.lerpVectors(anim.from, anim.to, e);
      controls.target.lerpVectors(anim.fromT, anim.toT, e);
      if (anim.t >= 1) anim = null;
    }
    controls.update();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    setView: (n) => setPose(n, true),
    setXray: (on) => { xray = on; applyXray(); },
    select: (id) => {
      const m = id && byId.get(id);
      if (!m) { outline.visible = false; return; }
      const { w, hh, depth } = m.userData;
      outline.scale.set(w + 0.006, hh + 0.006, depth + 0.006);
      outline.position.copy(m.position);
      outline.visible = true;
    },
    highlightLinks: (id) => {
      cableMeshes.forEach((c) => {
        const k = c.userData.cable;
        c.material.opacity = !id || k.a === id || k.b === id ? 1 : 0.12;
      });
    },
    resize,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => { x.map?.dispose?.(); x.dispose?.(); });
      });
      renderer.dispose();
      el.remove();
    },
  };
}
