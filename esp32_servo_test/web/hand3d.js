import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FINGER_COLORS, clamp } from "./hand.js";

const ACCENT = 0xb9ff38;

function cssHex(color) {
  return parseInt(color.slice(1), 16);
}

function makeMaterials() {
  const shared = { side: THREE.DoubleSide };
  return {
    skin: new THREE.MeshPhongMaterial({
      ...shared,
      color: 0xe2b48a,
      specular: 0x6a4a38,
      shininess: 18,
      emissive: 0x2a1810,
    }),
    skinDark: new THREE.MeshPhongMaterial({
      ...shared,
      color: 0xc48a62,
      specular: 0x5a3a2a,
      shininess: 12,
      emissive: 0x1c100c,
    }),
    knuckle: new THREE.MeshPhongMaterial({
      ...shared,
      color: 0xd4a074,
      specular: 0x5a3a2a,
      shininess: 14,
      emissive: 0x22140e,
    }),
    nails: FINGER_COLORS.map(
      (color) =>
        new THREE.MeshPhongMaterial({
          ...shared,
          color: cssHex(color),
          specular: 0xffffff,
          shininess: 70,
          emissive: cssHex(color),
          emissiveIntensity: 0.08,
        })
    ),
  };
}

function createPhalanx(length, radius, materials, { tip = false, nailIndex = 0 } = {}) {
  const group = new THREE.Group();
  const shaft = Math.max(length - radius * 1.7, length * 0.38);
  const bone = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, shaft, 8, 16),
    materials.skin
  );
  bone.position.y = length / 2;
  bone.castShadow = true;
  group.add(bone);

  const knuckle = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.02, 16, 12),
    materials.knuckle
  );
  group.add(knuckle);

  if (tip) {
    const nail = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.15, radius * 0.72, radius * 0.16),
      materials.nails[nailIndex]
    );
    nail.position.set(0, length - radius * 0.15, radius * 0.72);
    group.add(nail);
  }

  return group;
}

function createFinger(spec, materials) {
  const root = new THREE.Group();
  const oppose = new THREE.Group();
  root.add(oppose);
  const joints = [];
  let parent = oppose;

  spec.lengths.forEach((length, index) => {
    const pivot = new THREE.Group();
    parent.add(pivot);
    pivot.add(
      createPhalanx(length, spec.radii[index], materials, {
        tip: index === spec.lengths.length - 1,
        nailIndex: spec.nailIndex,
      })
    );
    const next = new THREE.Group();
    next.position.y = length;
    pivot.add(next);
    joints.push(pivot);
    parent = next;
  });

  return {
    root,
    oppose,
    joints,
    isThumb: Boolean(spec.isThumb),
  };
}

function aimThumb(object, direction) {
  const yAxis = direction.clone().normalize();
  const xAxis = new THREE.Vector3().crossVectors(yAxis, new THREE.Vector3(0, 0, 1));
  if (xAxis.lengthSq() < 1e-6) {
    xAxis.crossVectors(yAxis, new THREE.Vector3(1, 0, 0));
  }
  xAxis.normalize();
  const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
  object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis));
}

function createPalm(materials) {
  const group = new THREE.Group();

  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 20), materials.skin);
  palm.scale.set(1.08, 1.18, 0.4);
  palm.castShadow = true;
  palm.receiveShadow = true;
  group.add(palm);

  const pad = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 16), materials.skinDark);
  pad.scale.set(1.05, 1.12, 0.28);
  pad.position.z = 0.1;
  group.add(pad);

  const thenar = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), materials.skin);
  thenar.scale.set(1.2, 1.15, 0.9);
  thenar.position.set(-0.34, 0.02, 0.08);
  group.add(thenar);

  const hypothenar = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), materials.skin);
  hypothenar.scale.set(1.1, 1.35, 0.8);
  hypothenar.position.set(0.34, -0.18, 0.06);
  group.add(hypothenar);

  const wrist = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, 0.38, 8, 16),
    materials.skinDark
  );
  wrist.position.y = -0.78;
  wrist.scale.set(1.35, 1, 0.85);
  group.add(wrist);

  return group;
}

function buildHand(materials) {
  const root = new THREE.Group();
  root.add(createPalm(materials));

  const specs = [
    {
      name: "thumb",
      nailIndex: 0,
      lengths: [0.2, 0.3, 0.22],
      radii: [0.095, 0.088, 0.074],
      isThumb: true,
      position: new THREE.Vector3(-0.32, 0.06, 0.08),
      restDir: new THREE.Vector3(-0.62, 0.58, 0.52),
      closedDir: new THREE.Vector3(0.18, 0.22, 0.78),
    },
    {
      name: "index",
      nailIndex: 1,
      lengths: [0.42, 0.26, 0.2],
      radii: [0.082, 0.072, 0.06],
      position: new THREE.Vector3(-0.3, 0.58, 0.02),
      rotation: new THREE.Euler(0.08, 0, 0.1),
    },
    {
      name: "middle",
      nailIndex: 2,
      lengths: [0.46, 0.28, 0.22],
      radii: [0.086, 0.074, 0.062],
      position: new THREE.Vector3(-0.08, 0.62, 0.01),
      rotation: new THREE.Euler(0.06, 0, 0.02),
    },
    {
      name: "ring",
      nailIndex: 3,
      lengths: [0.42, 0.26, 0.2],
      radii: [0.08, 0.07, 0.058],
      position: new THREE.Vector3(0.14, 0.58, 0.02),
      rotation: new THREE.Euler(0.08, 0, -0.06),
    },
    {
      name: "pinky",
      nailIndex: 4,
      lengths: [0.34, 0.22, 0.17],
      radii: [0.068, 0.058, 0.05],
      position: new THREE.Vector3(0.34, 0.5, 0.04),
      rotation: new THREE.Euler(0.12, 0, -0.16),
    },
  ];

  const fingers = specs.map((spec) => {
    const finger = createFinger(spec, materials);
    finger.root.position.copy(spec.position);
    if (spec.isThumb) {
      finger.restDir = spec.restDir.clone();
      finger.closedDir = spec.closedDir.clone();
      aimThumb(finger.root, finger.restDir);
    } else {
      finger.root.rotation.copy(spec.rotation);
      finger.baseRotation = spec.rotation.clone();
    }
    root.add(finger.root);
    return finger;
  });

  return { root, fingers };
}

function applyFingerCurl(finger, curl) {
  const closed = clamp(curl, 0, 1);
  if (finger.isThumb) {
    const direction = finger.restDir.clone().lerp(finger.closedDir, closed).normalize();
    aimThumb(finger.root, direction);
    finger.oppose.rotation.set(0, 0, 0);
    finger.joints[0].rotation.x = THREE.MathUtils.degToRad(6 + closed * 18);
    finger.joints[1].rotation.x = THREE.MathUtils.degToRad(10 + closed * 46);
    finger.joints[2].rotation.x = THREE.MathUtils.degToRad(8 + closed * 36);
    return;
  }
  finger.joints[0].rotation.x = THREE.MathUtils.degToRad(10 + closed * 68);
  finger.joints[1].rotation.x = THREE.MathUtils.degToRad(8 + closed * 86);
  finger.joints[2].rotation.x = THREE.MathUtils.degToRad(6 + closed * 52);
}

export function createHandSimulation(canvas, { poseLabelEl } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101510);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0.9, 1.45, 3.8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x101510, 1);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.2;
  controls.maxDistance = 7.2;
  controls.maxPolarAngle = Math.PI * 0.8;
  controls.target.set(0, 0.35, 0);
  controls.update();

  scene.add(new THREE.AmbientLight(0xfff0e4, 1.15));
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x2a241c, 1.35));

  const key = new THREE.DirectionalLight(0xfff4e8, 2.1);
  key.position.set(2.2, 3.8, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xb9d4ff, 0.7);
  rim.position.set(-2.8, 1.4, -2.2);
  scene.add(rim);

  const fill = new THREE.PointLight(0xffe2c4, 1.6, 10);
  fill.position.set(0.1, 1.1, 2.4);
  scene.add(fill);

  const grid = new THREE.GridHelper(7, 18, 0x6f8a4a, 0x2f3d30);
  grid.position.y = -1.28;
  scene.add(grid);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 48),
    new THREE.MeshPhongMaterial({ color: 0x1a221c, shininess: 6 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.279;
  ground.receiveShadow = true;
  scene.add(ground);

  const materials = makeMaterials();
  const hand = buildHand(materials);
  hand.root.position.y = 0.08;
  hand.root.traverse((obj) => {
    obj.frustumCulled = false;
  });
  scene.add(hand.root);

  const targetCurls = [0.12, 0.1, 0.1, 0.12, 0.16];
  const displayCurls = [...targetCurls];
  let mirrored = true;
  let rafId = 0;
  let disposed = false;

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(canvas.parentElement || canvas);

  function resize() {
    const parent = canvas.parentElement || canvas;
    const width = Math.max(parent.clientWidth, 1);
    const height = Math.max(parent.clientHeight, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  }

  function applyPose() {
    hand.root.scale.x = mirrored ? -1 : 1;
    hand.fingers.forEach((finger, index) => applyFingerCurl(finger, displayCurls[index]));
  }

  function tick() {
    if (disposed) return;
    for (let i = 0; i < 5; i += 1) {
      displayCurls[i] += (targetCurls[i] - displayCurls[i]) * 0.22;
    }
    applyPose();
    controls.update();
    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(tick);
  }

  resize();
  applyPose();
  tick();

  return {
    setCurls(curls) {
      for (let i = 0; i < 5; i += 1) {
        targetCurls[i] = clamp(curls?.[i] ?? targetCurls[i], 0, 1);
      }
    },
    setMirrored(value) {
      mirrored = Boolean(value);
    },
    setPoseLabel(label) {
      if (poseLabelEl) poseLabelEl.textContent = label || "";
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
