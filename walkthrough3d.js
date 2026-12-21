import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = THREE.MathUtils.clamp;
const smoothstep = THREE.MathUtils.smoothstep;

function canvasTexture(kind, width = 768, height = 768) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (kind === 'stone') {
    ctx.fillStyle = '#cbbda3';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 9000; i += 1) {
      const value = 140 + Math.random() * 70;
      ctx.fillStyle = `rgba(${value},${value * .94},${value * .82},${Math.random() * .12})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, Math.random() * 3 + .4, Math.random() * 3 + .4);
    }
    ctx.strokeStyle = 'rgba(93,79,61,.16)';
    ctx.lineWidth = 2;
    for (let y = 0; y < height; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y + Math.random() * 10);
      ctx.lineTo(width, y + Math.random() * 10);
      ctx.stroke();
    }
  }

  if (kind === 'plaster') {
    ctx.fillStyle = '#e7dfcf';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 7000; i += 1) {
      const shade = Math.random() > .5 ? 255 : 116;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * .035})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
    }
  }

  if (kind === 'wood') {
    ctx.fillStyle = '#5f4834';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 6) {
      const alpha = .03 + Math.random() * .09;
      ctx.strokeStyle = `rgba(30,18,10,${alpha})`;
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= width; x += 32) ctx.lineTo(x, y + Math.sin(x * .025 + y) * 2.5);
      ctx.stroke();
    }
  }

  if (kind === 'linen') {
    ctx.fillStyle = '#d7cdbd';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(90,75,56,.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 5) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
    }
  }

  if (kind === 'sky') {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#a8c2c5');
    sky.addColorStop(.42, '#e6d8bd');
    sky.addColorStop(.53, '#788f8f');
    sky.addColorStop(.535, '#546e70');
    sky.addColorStop(1, '#263f40');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(34,48,43,.45)';
    ctx.beginPath();
    ctx.moveTo(0, height * .56);
    for (let x = 0; x <= width; x += 18) {
      ctx.lineTo(x, height * (.52 - Math.sin(x * .025) * .035 - Math.sin(x * .006) * .05));
    }
    ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function createMaterials(renderer) {
  const stoneMap = canvasTexture('stone');
  stoneMap.repeat.set(3, 3);
  const plasterMap = canvasTexture('plaster');
  plasterMap.repeat.set(2, 2);
  const woodMap = canvasTexture('wood');
  woodMap.repeat.set(1.8, 2.2);
  const linenMap = canvasTexture('linen');
  linenMap.repeat.set(3, 3);

  return {
    stone: new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xd1c3aa, roughness: .9, metalness: 0 }),
    paleStone: new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xe5dac8, roughness: .84 }),
    plaster: new THREE.MeshStandardMaterial({ map: plasterMap, color: 0xf0e9dd, roughness: .98 }),
    wood: new THREE.MeshStandardMaterial({ map: woodMap, color: 0x6d5038, roughness: .58 }),
    darkWood: new THREE.MeshStandardMaterial({ map: woodMap, color: 0x2d241d, roughness: .5 }),
    linen: new THREE.MeshStandardMaterial({ map: linenMap, color: 0xded3c0, roughness: 1 }),
    linenDark: new THREE.MeshStandardMaterial({ map: linenMap, color: 0x6c6c5e, roughness: 1 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8b6040, roughness: .3, metalness: .65 }),
    black: new THREE.MeshStandardMaterial({ color: 0x171b18, roughness: .45, metalness: .18 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xb8d4d3, transparent: true, opacity: .18, transmission: .6, roughness: .08, metalness: 0, side: THREE.DoubleSide }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x2d7777, roughness: .13, metalness: .05, transparent: true, opacity: .88, transmission: .15 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: .8 }),
    green: new THREE.MeshStandardMaterial({ color: 0x495c3e, roughness: .94 }),
  };
}

function buildResidence(scene, materials) {
  const world = new THREE.Group();
  scene.add(world);

  const mesh = (geometry, material, position, rotation = [0, 0, 0], shadows = true) => {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(...position);
    item.rotation.set(...rotation);
    item.castShadow = shadows;
    item.receiveShadow = shadows;
    world.add(item);
    return item;
  };

  const box = (size, position, material = materials.plaster, rotation, radius = 0) => {
    const geometry = radius
      ? new RoundedBoxGeometry(size[0], size[1], size[2], 4, radius)
      : new THREE.BoxGeometry(...size);
    return mesh(geometry, material, position, rotation);
  };

  const cylinder = (r1, r2, h, position, material, rotation = [0, 0, 0], segments = 32) =>
    mesh(new THREE.CylinderGeometry(r1, r2, h, segments), material, position, rotation);

  // Landscape and approach.
  box([24, .3, 28], [0, -.22, 25], materials.stone);
  for (let z = 17; z < 38; z += 3.2) box([3.3, .12, 2.35], [0, .02, z], materials.paleStone);
  for (let i = 0; i < 28; i += 1) {
    const side = i % 2 ? 1 : -1;
    const x = side * (3.3 + Math.random() * 6.5);
    const z = 17 + Math.random() * 21;
    cylinder(.08, .16, 1.2 + Math.random() * 1.4, [x, .65, z], materials.wood);
    const crown = mesh(new THREE.IcosahedronGeometry(.65 + Math.random() * .55, 1), materials.green, [x, 1.7 + Math.random() * .6, z]);
    crown.scale.y = 1.35;
  }

  // Continuous architectural shell.
  box([20, .28, 35], [0, -.18, -2.5], materials.paleStone);
  box([8.2, 5.4, .45], [-5.9, 2.7, 14], materials.stone);
  box([8.2, 5.4, .45], [5.9, 2.7, 14], materials.stone);
  box([3.7, 1.55, .45], [0, 4.63, 14], materials.stone);
  box([.45, 5.4, 34], [-10, 2.7, -2.5], materials.plaster);
  box([.45, 5.4, 34], [10, 2.7, -2.5], materials.plaster);

  // Entry corridor and ceiling beams.
  box([.28, 4.3, 7], [-2.8, 2.15, 10.3], materials.plaster);
  box([.28, 4.3, 7], [2.8, 2.15, 10.3], materials.plaster);
  for (let z = 7.3; z <= 13.4; z += 1.25) box([6.2, .18, .22], [0, 4.45, z], materials.darkWood);

  // Living-room walls, fireplace and glazing.
  box([6.4, 5.4, .35], [-6.8, 2.7, -7.8], materials.plaster);
  box([6.4, 5.4, .35], [6.8, 2.7, -7.8], materials.plaster);
  box([4.1, 1.1, .35], [0, 4.85, -7.8], materials.plaster);
  box([3.6, 2.5, .65], [-6.8, 1.25, -7.3], materials.stone);
  box([2.25, 1.45, .12], [-6.8, 1.35, -6.95], materials.black);

  // Glass wall toward the private rooms and terrace.
  for (const x of [-4.2, 0, 4.2]) {
    box([.12, 4.7, .18], [x, 2.35, -7.95], materials.black);
  }
  box([8.3, 4.65, .08], [0, 2.35, -7.88], materials.glass, undefined, 0);

  // Kitchen zone.
  box([7.1, 2.65, .55], [6.15, 1.35, -6.7], materials.darkWood);
  for (let i = 0; i < 4; i += 1) box([1.42, 1.9, .08], [3.8 + i * 1.55, 1.45, -6.38], materials.wood);
  box([5.6, .92, 1.7], [5.3, .46, -2.8], materials.paleStone, undefined, .08);
  box([5.9, .12, 1.9], [5.3, .98, -2.8], materials.stone, undefined, .03);
  for (const x of [4.15, 5.3, 6.45]) {
    cylinder(.28, .34, .1, [x, 3.2, -2.8], materials.bronze);
    cylinder(.035, .035, 2.2, [x, 4.3, -2.8], materials.black);
  }

  // Living furniture.
  box([5.5, .65, 2.05], [-2.5, .43, 2.15], materials.linen, [0, .08, 0], .18);
  box([5.2, .8, .42], [-2.5, 1.0, 2.95], materials.linen, [0, .08, 0], .16);
  for (const x of [-4.25, -2.5, -.75]) box([1.55, .42, .4], [x, 1.2, 2.65], materials.linenDark, [0, .08, 0], .12);
  box([2.8, .28, 1.25], [1.5, .55, 1], materials.stone, undefined, .06);
  cylinder(.7, .82, .24, [4.5, .65, 2.1], materials.darkWood);
  box([1.7, .7, 1.55], [5.9, .5, 2.3], materials.linenDark, [0, -.45, 0], .25);

  // Corridor to suite.
  box([.3, 4.2, 8], [-3.2, 2.1, -11.8], materials.plaster);
  box([.3, 4.2, 8], [3.2, 2.1, -11.8], materials.plaster);
  box([6.7, .22, 8], [0, 4.25, -11.8], materials.wood);

  // Primary suite.
  box([9.2, 4.4, .35], [4.9, 2.2, -16], materials.plaster);
  box([5.7, 1.05, 2.45], [0, .62, -14], materials.linen, undefined, .16);
  box([5.3, 1.6, .38], [0, 1.15, -15], materials.linen, undefined, .14);
  box([5.9, .22, 2.75], [0, .05, -14.1], materials.wood);
  for (const x of [-2.35, 2.35]) {
    cylinder(.45, .55, .68, [x, .42, -14.7], materials.darkWood);
    cylinder(.22, .32, .06, [x, 2.9, -14.7], materials.linen);
    cylinder(.025, .025, 1.65, [x, 2.05, -14.7], materials.bronze);
  }

  // Bathing room connected at the left of the suite.
  box([.3, 4.3, 2.3], [-4.5, 2.15, -9.35], materials.stone);
  box([.3, 4.3, 1.55], [-4.5, 2.15, -15.22], materials.stone);
  box([5.1, .9, 2.05], [-6.8, .53, -14], materials.white, [0, 0, 0], .42);
  box([5.3, .5, .9], [-6.8, 1.0, -14], materials.white, undefined, .3);
  cylinder(.038, .038, 1.35, [-4.7, 1.15, -13.9], materials.bronze);
  cylinder(.2, .2, .06, [-4.7, 1.82, -13.9], materials.bronze);
  box([2.8, .28, .9], [-6.8, 1.2, -10.2], materials.paleStone, undefined, .05);
  box([2.5, 2.1, .08], [-6.8, 2.45, -10.68], materials.glass);

  // Rear glazing and walkable terrace threshold.
  box([7, 5.2, .32], [-6.5, 2.6, -18], materials.stone);
  box([7, 5.2, .32], [6.5, 2.6, -18], materials.stone);
  box([6, 1.05, .32], [0, 4.68, -18], materials.stone);
  for (const x of [-2.8, 0, 2.8]) box([.1, 4.1, .12], [x, 2.05, -18], materials.black);
  box([5.7, 4.05, .06], [0, 2.05, -18.08], materials.glass);
  box([20, .3, 18], [0, -.16, -27], materials.paleStone);
  box([9, .18, 4.6], [4.8, .08, -26], materials.water, undefined, .14);
  box([9.5, .25, 5.1], [4.8, -.05, -26], materials.stone, undefined, .14);
  box([4.8, .55, 1.8], [-5.6, .4, -24.5], materials.linen, undefined, .2);
  box([4.5, .65, .35], [-5.6, .92, -25.25], materials.linen, undefined, .15);
  cylinder(.78, .9, .25, [-2.1, .45, -24.3], materials.darkWood);

  // Horizon backdrop gives the open terrace real depth without a video plane.
  const horizon = canvasTexture('sky', 1536, 768);
  mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: horizon, fog: false }), [0, 9, -48]);

  // Door with a true hinge animation.
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.75, 0, 13.7);
  world.add(doorPivot);
  const door = new THREE.Mesh(new RoundedBoxGeometry(3.45, 3.95, .18, 4, .04), materials.wood);
  door.position.set(1.72, 2.0, 0);
  door.castShadow = true;
  doorPivot.add(door);
  const handle = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 10), materials.bronze);
  handle.position.set(3.05, 2.02, -.16);
  doorPivot.add(handle);

  // Warm pools of light inside.
  for (const [x, y, z, intensity] of [[0, 3.7, 9, 18], [-1, 4.6, 1, 26], [5.3, 3.7, -3, 22], [0, 3.5, -13, 16], [-6.5, 3.2, -14, 12]]) {
    const light = new THREE.PointLight(0xffc98c, intensity, 8, 2);
    light.position.set(x, y, z);
    light.castShadow = false;
    world.add(light);
  }

  return { doorPivot, water: world.children.find((item) => item.material === materials.water) };
}

export function initVirtualWalkthrough(canvas, { onReady } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9baaaa);
  scene.fog = new THREE.FogExp2(0x8f9d98, .012);

  const camera = new THREE.PerspectiveCamera(52, 1, .08, 140);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const materials = createMaterials(renderer);
  const residence = buildResidence(scene, materials);

  const hemi = new THREE.HemisphereLight(0xd9e4df, 0x5d4f3c, 2.4);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd3a0, 5.8);
  sun.position.set(-11, 16, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 25;
  sun.shadow.camera.bottom = -25;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -.00015;
  scene.add(sun);

  const cameraPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.68, 33),
    new THREE.Vector3(0, 1.68, 24),
    new THREE.Vector3(0, 1.68, 15.4),
    new THREE.Vector3(0, 1.68, 11),
    new THREE.Vector3(0, 1.7, 5.2),
    new THREE.Vector3(-.8, 1.72, 1.2),
    new THREE.Vector3(4.2, 1.7, -1.5),
    new THREE.Vector3(5.2, 1.68, -5.6),
    new THREE.Vector3(2.6, 1.68, -8.4),
    new THREE.Vector3(0, 1.65, -11.6),
    new THREE.Vector3(-2.7, 1.65, -12),
    new THREE.Vector3(-3.2, 1.65, -10.9),
    new THREE.Vector3(-2.4, 1.68, -16.2),
    new THREE.Vector3(0, 1.7, -19.2),
    new THREE.Vector3(0, 1.72, -27.5),
  ], false, 'catmullrom', .28);

  const lookKeys = [
    { p: 0, target: new THREE.Vector3(0, 1.9, 14) },
    { p: .14, target: new THREE.Vector3(0, 1.8, 10) },
    { p: .3, target: new THREE.Vector3(-.5, 1.35, -.4) },
    { p: .46, target: new THREE.Vector3(5.8, 1.25, -6.2) },
    { p: .57, target: new THREE.Vector3(0, 1.55, -11.4) },
    { p: .66, target: new THREE.Vector3(0, 1.1, -14.2) },
    { p: .78, target: new THREE.Vector3(-7.1, 1.05, -14.2) },
    { p: .88, target: new THREE.Vector3(0, 1.65, -20.5) },
    { p: 1, target: new THREE.Vector3(0, 2.1, -47) },
  ];

  function lookTargetAt(progress, target) {
    const nextIndex = lookKeys.findIndex((key) => key.p >= progress);
    if (nextIndex <= 0) return target.copy(lookKeys[0].target);
    if (nextIndex === -1) return target.copy(lookKeys.at(-1).target);
    const previous = lookKeys[nextIndex - 1];
    const next = lookKeys[nextIndex];
    const amount = smoothstep(progress, previous.p, next.p);
    return target.copy(previous.target).lerp(next.target, amount);
  }

  let targetProgress = 0;
  let renderedProgress = 0;
  const pointer = new THREE.Vector2();
  const look = new THREE.Vector3();
  const position = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  function resize() {
    const width = canvas.clientWidth || innerWidth;
    const height = canvas.clientHeight || innerHeight;
    const ratio = Math.min(devicePixelRatio, innerWidth < 700 ? 1.2 : 1.6);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 700 ? 61 : 52;
    camera.updateProjectionMatrix();
  }

  function movePointer(event) {
    pointer.x = (event.clientX / innerWidth - .5) * 2;
    pointer.y = (event.clientY / innerHeight - .5) * 2;
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', movePointer, { passive: true });
  resize();

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const delta = Math.min(clock.getDelta(), .05);
    renderedProgress = THREE.MathUtils.damp(renderedProgress, targetProgress, 8.5, delta);
    cameraPath.getPoint(clamp(renderedProgress, 0, 1), position);
    camera.position.copy(position);
    lookTargetAt(renderedProgress, look);
    look.x += pointer.x * .22;
    look.y -= pointer.y * .12;
    camera.lookAt(look);

    const doorOpen = smoothstep(renderedProgress, .115, .235);
    residence.doorPivot.rotation.y = -doorOpen * 1.42;
    if (residence.water) residence.water.material.roughness = .11 + Math.sin(performance.now() * .00045) * .025;
    renderer.render(scene, camera);
  });

  requestAnimationFrame(() => {
    renderer.render(scene, camera);
    onReady?.();
  });

  return {
    setProgress(value) { targetProgress = clamp(value, 0, 1); },
    getProgress() { return renderedProgress; },
    destroy() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', movePointer);
      renderer.dispose();
    }
  };
}
