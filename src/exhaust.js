// Geometry is in the car's local space. Follow the model's moving exhaust
// bell instead of the body origin so that the plume never floats off the port.
import { VISION, SUNSHINE } from './race.js';
import * as T from 'three';

const pi = Math.PI;
const additive = {
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  toneMapped: false,
};
function winding(outer) {
  const pos = [],
    colors = [],
    indices = [];
  for (let i = 0; i <= 56; i++) {
    const u = i / 56,
      a = u * 4.7 * pi,
      w = Math.sin(pi * Math.pow(u, 0.76));
    const radius = 0.135 + 0.24 * w + 0.063 * u,
      half = (outer ? 0.071 : 0.021) * (0.1 + w);
    for (const side of [-1, 1]) {
      const r = radius + half * side;
      pos.push(Math.cos(a) * r, Math.sin(a) * r, -0.045 - u * 2.95);
      colors.push(1 - u, 1 - u, 1 - u);
    }
    const k = 2 * i;
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(indices);
  return mesh;
}
export function exhaust(parent, source, rig, flame, fixed) {
  const id = source.id,
    phoenix = id === 6,
    deploy = !!source.rig?.nozzles?.length && id >= 3,
    anchors = deploy
      ? source.rig.nozzles.map((n) => ({
          anchor: rig.get(n.pt ? n.parent : n),
          size: n.size,
          tip: n.pt || [0, 0, id === 3 ? -0.415 : -0.3],
        }))
      : [-1, 1],
    base = phoenix ? 0.62 : id === 5 ? 0.72 : id === 4 ? 0.76 : 1;
  const lightMat = new T.SpriteMaterial({ ...additive, map: flame });
  const mat = new T.MeshBasicMaterial({ ...additive, map: flame, side: T.DoubleSide });
  const plane = new T.PlaneGeometry(0.92, 3.52);
  const heads = [];
  const spirals = deploy
    ? [false, true].map((outer) => ({
        mesh: winding(outer),
        mat: new T.MeshBasicMaterial({
          ...additive,
          vertexColors: true,
          side: T.DoubleSide,
          color:
            id === SUNSHINE
              ? outer
                ? 0xffab25
                : 0x99fcff
              : phoenix
                ? outer
                  ? 0xc346ff
                  : 0xb6faff
                : outer
                  ? id === 4
                    ? 0xff267d
                    : id === 5
                      ? 0x00d1eb
                      : 0x078aff
                  : id === 4
                    ? 0xffd6ad
                    : 0xb1ffff,
        }),
      }))
    : [];
  for (const a of anchors) {
    const node = new T.Group(),
      jet = new T.Group(),
      helix = new T.Group();
    parent.add(node);
    node.add(jet, helix);
    const radius = id === VISION || id === SUNSHINE ? a.size : id >= 7 ? a.size * 1.37 : base;
    node.scale.set(radius, radius, 1);
    const light = new T.Sprite(lightMat);
    light.position.z = -0.09;
    light.scale.set(0.96, 0.92, 1);
    jet.add(light);
    for (let j = 0; j < 3; j++) {
      const quad = new T.Mesh(plane, mat);
      quad.position.z = -1.02;
      quad.rotation.set(-pi / 2, 0, (j * pi) / 3, 'ZXY');
      jet.add(quad);
    }
    for (const { mesh, mat: glow } of spirals)
      for (let angle of [0, pi]) {
        const ribbon = new T.Mesh(mesh, glow);
        ribbon.rotation.z = angle;
        ribbon.renderOrder = 4;
        helix.add(ribbon);
      }
    if (!deploy) node.position.set(fixed[0] * a, fixed[1], fixed[2]);
    heads.push({ node, jet, helix, a });
  }
  const p = new T.Vector3();
  const warm = source.rig?.livery === 'pink' || source.rig?.livery === 'red';
  const normal = new T.Color(
      id >= 7 ? (warm ? 0xff9661 : source.rig.nozzles[0].color) : phoenix ? 0xffc3ff : 0xffffff,
    ),
    hot = new T.Color(phoenix ? 0xf697ff : id === 4 ? 0xff71b4 : 0x71edff);
  return (d, clock) => {
    const strength = phoenix ? d.flame * T.MathUtils.smoothstep(d.ext, 0.29, 0.71) : d.flame;
    if (strength < 0.012 || (id >= 7 && d.ext < 0.53)) {
      for (const h of heads) h.node.visible = false;
      return;
    }
    mat.color.copy(normal).lerp(hot, d.twist);
    mat.opacity = strength * (phoenix ? 0.56 : id === 4 ? 0.59 : 0.78);
    lightMat.opacity = strength * (phoenix ? 0.76 : 0.97);
    if (deploy) {
      spirals[0].mat.opacity = d.twist * strength;
      spirals[1].mat.opacity = d.twist * 0.63 * strength;
    }
    for (const { node, jet, helix, a } of heads) {
      node.visible = true;
      if (deploy) {
        p.fromArray(a.tip);
        // AA-1 has a sliding, rotating cone inside each nozzle. Keep the four
        // narrow plumes behind the gold tips, and out of the retracted cowls.
        if (phoenix) p.z -= 0.22 * d.ext + 0.087 * d.twist;
        node.position.copy(parent.worldToLocal(a.anchor.localToWorld(p)));
        if (id === SUNSHINE)
          node.rotation.set(-0.032 * d.lift, -0.48 * d.bank * d.lift, 0.164 * d.bank * d.lift);
      }
      jet.scale.z = (0.9 + 0.21 * d.twist + 0.07 * Math.cos(clock * 73 + node.position.x)) * strength;
      helix.visible = d.twist > 0.01;
      if (helix.visible) {
        helix.rotation.z = (node.position.x > 0 ? 1 : -1) * clock * 13.5;
        helix.scale.z = (phoenix ? 0.81 : 1) * (0.61 + 0.39 * d.twist);
      }
    }
  };
}
