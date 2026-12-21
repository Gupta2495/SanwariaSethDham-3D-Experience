// toran.js - carved pink-sandstone double-arch Toran Dwar (plain ES module).
// Local frame: X runs across the road, Y is up, Z is the gate depth (centred on 0).

const PIER_W = 1.4;      // pier shaft width
const PLINTH = 2.1;      // plinth footprint (square)
const PLINTH_H = 0.9;    // total plinth height (two steps)
const SPRING = 5.2;      // height of the arch springing
const FACE_H = 8.2;      // top of the front face (underside of cornice)
const FACE_D = 1.2;      // face extrusion depth
const CAP = 1.7;         // capital block size

// World transform helper shared by the model and the footprints.
function toranPlace(opts) {
  const o = opts || {};
  return { x: o.x || 0, z: o.z || 0, angle: o.angle || 0, span: o.span || 15 };
}

// Local X of the three pier centres (outer, central, outer).
function toranPierXs(span) {
  const o = span / 2 - PLINTH / 2;
  return [-o, 0, o];
}

export function toranDwar(T, scene, fest, opts) {
  const { x, z, angle, span } = toranPlace(opts);
  const group = new T.Group();
  group.name = 'toranDwar';
  group.position.set(x, 0, z);
  group.rotation.y = angle;

  // Shared materials (4) and a small geometry cache.
  const mk = (color, rough) => {
    const m = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: rough, metalness: 0.0 });
    fest.wash(m);
    return m;
  };
  const mBase = mk('#e8c8b4', 0.92);   // R26: pale pink stone as in the owner's photo
  const mCarve = mk('#dbb39f', 0.95);
  const mCrest = mk('#f1d6c4', 0.9);
  const mGold = mk('#d9a441', 0.55);

  const cache = {};
  const geo = (key, make) => cache[key] || (cache[key] = make());
  const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d));
  const cyl = (rt, rb, h, n) => geo(`c${rt},${rb},${h},${n}`, () => new T.CylinderGeometry(rt, rb, h, n));

  // Add a mesh to the group at (px,py,pz) with shadows on.
  const add = (g, m, px, py, pz) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(px, py, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const piers = toranPierXs(span);

  // ---- Front face: one shape, two arched holes clear to the ground ----
  const faceHalf = piers[2] + PIER_W / 2;              // outer edge of outer piers
  const face = new T.Shape();
  face.moveTo(-faceHalf, -0.2);                        // dips 0.2 m below ground so holes
  face.lineTo(faceHalf, -0.2);                         // never touch the outline
  face.lineTo(faceHalf, FACE_H);
  face.lineTo(-faceHalf, FACE_H);
  face.lineTo(-faceHalf, -0.2);

  const innerOuter = piers[2] - PIER_W / 2;            // inner edge of outer pier (abs)
  const innerCentre = PIER_W / 2;                      // edge of central pier
  const openW = innerOuter - innerCentre;              // opening width
  const r = Math.min(openW / 2, FACE_H - 0.5 - SPRING); // semicircle radius (keep a lintel)
  const openCentres = [-(innerCentre + openW / 2), innerCentre + openW / 2];

  for (const cx of openCentres) {
    const x0 = cx - openW / 2, x1 = cx + openW / 2;
    const hole = new T.Path();
    hole.moveTo(x0, 0);
    hole.lineTo(x1, 0);
    hole.lineTo(x1, SPRING);
    // R26: cusped (scalloped) arch as in the owner's photo: seven lobes round the arch.
    for (let i = 0; i <= 84; i++) {
      const t = Math.PI * i / 84, lobe = 1 - 0.07 * Math.abs(Math.sin(7 * t));
      hole.lineTo(cx + Math.cos(t) * openW / 2 * lobe, SPRING + Math.sin(t) * r * lobe);
    }
    hole.lineTo(x0, 0);
    face.holes.push(hole);
  }
  const faceGeo = new T.ExtrudeGeometry(face, { depth: FACE_D, bevelEnabled: false, curveSegments: 20 });
  faceGeo.translate(0, 0, -FACE_D / 2);
  add(faceGeo, mBase, 0, 0, 0);

  // ---- Plinths (two steps) and capitals per pier ----
  for (const px of piers) {
    add(box(PLINTH, 0.6, PLINTH), mCarve, px, 0.3, 0);
    add(box(PLINTH - 0.3, PLINTH_H - 0.6, PLINTH - 0.3), mCarve, px, 0.6 + (PLINTH_H - 0.6) / 2, 0);
    add(box(CAP, 0.4, CAP), mCarve, px, SPRING + 0.2, 0);
    add(box(CAP - 0.3, 0.2, CAP - 0.3), mBase, px, SPRING + 0.5, 0);
  }

  // ---- Entablature: thin band under a projecting cornice slab ----
  add(box(span - 0.2, 0.2, 1.5), mCarve, 0, FACE_H - 0.1, 0);
  add(box(span + 0.8, 0.35, 1.8), mCarve, 0, FACE_H + 0.175, 0);
  const topY = FACE_H + 0.35;                          // top surface of cornice

  // ---- Raised half-disc crests over each arch ----
  const crestW = 3.2, crestH = 1.7, crestD = 0.5;
  const crest = new T.Shape();
  crest.moveTo(-crestW / 2, 0);
  crest.absellipse(0, 0, crestW / 2, crestH, Math.PI, 0, true); // over the top, left to right
  crest.lineTo(-crestW / 2, 0);
  const crestGeo = new T.ExtrudeGeometry(crest, { depth: crestD, bevelEnabled: false, curveSegments: 16 });
  crestGeo.translate(0, 0, -crestD / 2);
  for (const cx of openCentres) {
    add(crestGeo, mCrest, cx, topY, 0);
    // carved relief: an inner half-disc and a lotus boss on both faces
    const inner = new T.Shape();inner.moveTo(-crestW * 0.34, 0);inner.absellipse(0, 0, crestW * 0.34, crestH * 0.68, Math.PI, 0, true);inner.lineTo(-crestW * 0.34, 0);
    const innerGeo = geo('crestIn', () => { const g = new T.ExtrudeGeometry(inner, { depth: crestD + 0.16, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -(crestD + 0.16) / 2); return g; });
    add(innerGeo, mCarve, cx, topY + 0.02, 0);
    add(cyl(0.32, 0.32, crestD + 0.3, 14), mGold, cx, topY + crestH * 0.34, 0).rotation.x = Math.PI / 2;
  }
  // R26: bollard row across both openings, on the approach side and the road side
  const mYel = mk('#e8b820', 0.6), mBlk = mk('#2a2a2a', 0.7);
  for (const cx of openCentres) for (let k = -2; k <= 2; k++) for (const sz of [-1, 1]) {
    const bx = cx + k * openW / 5.5, bz = sz * (FACE_D / 2 + 3.2);
    add(cyl(0.11, 0.13, 0.9, 10), mYel, bx, 0.45, bz);
    add(cyl(0.115, 0.115, 0.16, 10), mBlk, bx, 0.62, bz);
  }

  // ---- Chhatris above the two outer piers and the central pier ----
  const postGeo = box(0.12, 1.0, 0.12);
  const domeGeo = geo('dome', () => new T.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2));
  for (const px of piers) {
    add(box(1.3, 0.15, 1.3), mCarve, px, topY + 0.075, 0);              // base slab
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
      add(postGeo, mBase, px + sx, topY + 0.15 + 0.5, sz);              // four thin posts
    }
    add(box(1.4, 0.15, 1.4), mCarve, px, topY + 1.15 + 0.075, 0);       // square cap
    const dome = add(domeGeo, mCrest, px, topY + 1.3, 0);
    dome.scale.set(1.0, 0.9, 1.0);
    add(cyl(0.03, 0.05, 0.4, 6), mGold, px, topY + 1.3 + 0.45 + 0.2, 0); // tiny spire
  }

  // ---- Kalash finials (stacked cylinders): cornice ends and crest apexes ----
  const kalash = (kx, ky) => {
    add(cyl(0.12, 0.16, 0.3, 10), mCarve, kx, ky + 0.15, 0);            // neck / base
    add(cyl(0.2, 0.2, 0.25, 12), mGold, kx, ky + 0.425, 0);             // pot
    add(cyl(0.05, 0.1, 0.25, 8), mGold, kx, ky + 0.675, 0);             // finial tip
  };
  const end = span / 2 + 0.4 - 0.25;
  kalash(-end, topY);
  kalash(end, topY);
  for (const cx of openCentres) kalash(cx, topY + crestH);

  scene.add(group);
  return group;
}

// World-space collision rectangles for the three plinths (same transform as the model).
// angle is the rotation about Y: local (lx, 0) maps to world (x + lx*cos, z - lx*sin).
export function toranFootprints(opts) {
  const { x, z, angle, span } = toranPlace(opts);
  const c = Math.cos(angle), s = Math.sin(angle);
  return toranPierXs(span).map((lx) => ({
    x: x + lx * c,
    z: z - lx * s,
    w: PLINTH,
    d: PLINTH,
    angle,
  }));
}
