import * as THREE from 'three';

const TAU = Math.PI * 2;
const SEGMENTS = 220;
const ACROSS = 8;

const smoothstep = (min, max, value) => {
  const x = THREE.MathUtils.clamp((value - min) / (max - min), 0, 1);
  return x * x * (3 - 2 * x);
};

const centerAt = (t, phase = 0) => {
  const angle = Math.PI / 2 + TAU * 1.5 * t + phase;
  const endIn = smoothstep(0, 0.14, t);
  const endOut = smoothstep(0, 0.14, 1 - t);
  const radius = 1.18 * (0.7 + 0.3 * endIn * endOut);

  return new THREE.Vector3(
    Math.sin(angle) * radius,
    3.3 - 6.6 * t,
    Math.cos(angle) * radius * 0.82,
  );
};

const widthAt = (t) => {
  const taper = smoothstep(0, 0.065, t) * smoothstep(0, 0.065, 1 - t);
  return Math.max(0.003, 0.7 * (0.9 + 0.1 * Math.sin(Math.PI * t)) * taper);
};

const frameAt = (t, phase) => {
  const epsilon = 0.0005;
  const before = centerAt(Math.max(0, t - epsilon), phase);
  const after = centerAt(Math.min(1, t + epsilon), phase);
  const center = centerAt(t, phase);
  const tangent = after.sub(before).normalize();
  const radial = new THREE.Vector3(center.x, 0, center.z).normalize();
  const across = new THREE.Vector3().crossVectors(tangent, radial).normalize();
  const normal = new THREE.Vector3().crossVectors(tangent, across).normalize();

  return { center, tangent, across, normal, width: widthAt(t) };
};

const surfacePoint = (frame, u, depth = 0) => {
  const camber = 0.055 * (1 - u * u);
  return frame.center.clone()
    .addScaledVector(frame.across, frame.width * u * 0.5)
    .addScaledVector(frame.normal, camber + depth);
};

const createRibbonGeometry = (phase) => {
  const positions = [];
  const longitudinal = [];
  const frames = [];
  const row = ACROSS + 1;
  const surfaceSize = (SEGMENTS + 1) * row;

  for (let i = 0; i <= SEGMENTS; i += 1) {
    frames.push(frameAt(i / SEGMENTS, phase));
  }

  for (let side = 0; side < 2; side += 1) {
    const depth = side === 0 ? 0.036 : -0.036;
    for (let i = 0; i <= SEGMENTS; i += 1) {
      for (let j = 0; j <= ACROSS; j += 1) {
        const u = -1 + (2 * j) / ACROSS;
        const point = surfacePoint(frames[i], u, depth);
        positions.push(point.x, point.y, point.z);
        longitudinal.push(i / SEGMENTS);
      }
    }
  }

  const indexOf = (side, i, j) => side * surfaceSize + i * row + j;
  const front = [];
  const back = [];
  const edges = [];

  for (let i = 0; i < SEGMENTS; i += 1) {
    for (let j = 0; j < ACROSS; j += 1) {
      const a = indexOf(0, i, j);
      const b = indexOf(0, i + 1, j);
      const c = indexOf(0, i + 1, j + 1);
      const d = indexOf(0, i, j + 1);
      front.push(a, b, c, a, c, d);

      const ab = indexOf(1, i, j);
      const bb = indexOf(1, i + 1, j);
      const cb = indexOf(1, i + 1, j + 1);
      const db = indexOf(1, i, j + 1);
      back.push(ab, db, cb, ab, cb, bb);
    }

    for (const j of [0, ACROSS]) {
      const a = indexOf(0, i, j);
      const b = indexOf(0, i + 1, j);
      const c = indexOf(1, i + 1, j);
      const d = indexOf(1, i, j);
      edges.push(a, b, c, a, c, d);
    }
  }

  for (const i of [0, SEGMENTS]) {
    for (let j = 0; j < ACROSS; j += 1) {
      const a = indexOf(0, i, j);
      const b = indexOf(0, i, j + 1);
      const c = indexOf(1, i, j + 1);
      const d = indexOf(1, i, j);
      edges.push(a, b, c, a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('gelixT', new THREE.Float32BufferAttribute(longitudinal, 1));
  geometry.setIndex([...front, ...back, ...edges]);
  geometry.addGroup(0, front.length, 0);
  geometry.addGroup(front.length, back.length, 1);
  geometry.addGroup(front.length + back.length, edges.length, 2);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
};

const createEdgeGeometry = (phase, edge) => {
  const points = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const frame = frameAt(i / SEGMENTS, phase);
    points.push(surfacePoint(frame, edge, 0.04));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, SEGMENTS, 0.012, 5, false);
};

const cylinderBetween = (start, end, material) => {
  const direction = end.clone().sub(start);
  const length = direction.length();
  const jointInset = Math.min(0.09, length * 0.1);
  // Open ends and a small inset keep cylinder geometry off the visible ribbon faces.
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1, 16, 1, true), material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.scale.y = length - jointInset * 2;
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
};

export const createGelixMark = () => {
  const group = new THREE.Group();
  const strands = [];
  const rungs = [];
  const edgeMaterials = [];
  const rungMaterials = [];

  const palettes = [
    { front: 0x16d9f1, back: 0x082e9d, side: 0x057ea9, edge: 0x7cf7ff },
    { front: 0x078fdf, back: 0x071c66, side: 0x07509f, edge: 0x24b9ff },
  ];

  [0, Math.PI].forEach((phase, strandIndex) => {
    const palette = palettes[strandIndex];
    const front = new THREE.MeshPhysicalMaterial({
      color: palette.front,
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.16,
      emissive: palette.front,
      emissiveIntensity: 0.055,
    });
    const back = new THREE.MeshPhysicalMaterial({
      color: palette.back,
      metalness: 0.5,
      roughness: 0.28,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
    const side = new THREE.MeshStandardMaterial({
      color: palette.side,
      metalness: 0.58,
      roughness: 0.24,
    });
    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: palette.edge,
      emissive: palette.edge,
      emissiveIntensity: 0.38,
      metalness: 0.3,
      roughness: 0.25,
    });
    edgeMaterials.push(edgeMaterial);

    const strand = new THREE.Group();
    const ribbon = new THREE.Mesh(createRibbonGeometry(phase), [front, back, side]);
    strand.add(ribbon);
    strand.add(new THREE.Mesh(createEdgeGeometry(phase, -1), edgeMaterial));
    strand.add(new THREE.Mesh(createEdgeGeometry(phase, 1), edgeMaterial));
    group.add(strand);
    strands.push(strand);
  });

  [0.235, 0.5, 0.765].forEach((t, index) => {
    const rungMaterial = new THREE.MeshStandardMaterial({
      color: 0x087ff5,
      emissive: 0x006dff,
      emissiveIntensity: 0.32,
      metalness: 0.58,
      roughness: 0.22,
    });
    const rung = cylinderBetween(centerAt(t, 0), centerAt(t, Math.PI), rungMaterial);
    rung.userData.index = index;
    rungMaterials.push(rungMaterial);
    rungs.push(rung);
    group.add(rung);
  });

  group.rotation.z = -0.035;
  group.scale.setScalar(1.04);

  return {
    group,
    strands,
    rungs,
    edgeMaterials,
    rungMaterials,
    frontMaterials: strands.map((strand) => strand.children[0].material[0]),
  };
};
