import * as T from 'three';

// The nozzles follow the suspension. The patches of light on the road
// instead stay in the local road plane while the body rolls and yaws.
export function installJets(parent, airborne) {
  const effects = new T.Group();
  effects.name = 'SunshineVectorJets';
  effects.userData.onlyFX = true;
  effects.visible = false;
  parent.add(effects);
  const up = new T.Vector3(0, 1, 0),
    direction = new T.Vector3();
  const luminous = (color) =>
    new T.MeshBasicMaterial({
      color,
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      toneMapped: false,
    });
  const put = (p, geometry, mat) => {
    const o = new T.Mesh(geometry, mat);
    p.add(o);
    return o;
  };
  const sets = [-1, 1].map((side) => {
    const mount = new T.Group();
    effects.add(mount);
    const alloy = new T.MeshStandardMaterial({ color: 0x394765, metalness: 0.78, roughness: 0.27 });
    put(mount, new T.CylinderGeometry(0.138, 0.168, 0.135, 24), alloy);
    const rim = put(
      mount,
      new T.TorusGeometry(0.141, 0.018, 6, 24),
      new T.MeshStandardMaterial({ color: 0xffbd36, metalness: 0.55, roughness: 0.22 }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.069;
    const beam = new T.Group();
    mount.add(beam);
    beam.position.y = 0.069;
    const layer = (r0, r1, color) => {
      const o = put(beam, new T.CylinderGeometry(r1, r0, 1, 16, 1, true), luminous(color));
      o.position.y = 0.5;
      return o;
    };
    const heat = layer(0.104, 0.025, 0xd3ffff),
      edge = layer(0.144, 0.29, 0x1aaaff);
    const cone = layer(0.169, 0.44, 0x184bff);
    // A soft radial falloff across the contact patch.
    const geom = new T.CircleGeometry(1, 32);
    const colors = new Float32Array(geom.attributes.position.count * 3);
    colors.set([1, 1, 1]);
    geom.setAttribute('color', new T.BufferAttribute(colors, 3));
    const pool = put(effects, geom, luminous(0x54faff));
    pool.material.vertexColors = true;
    pool.rotation.x = -Math.PI / 2;
    const pulse = put(effects, new T.RingGeometry(0.942, 1, 40), luminous(0x46efff));
    pulse.rotation.x = -Math.PI / 2;
    return { side, mount, beam, heat, edge, cone, pool, pulse };
  });
  return ({ lift = 0, suction = 0, bank = 0, fanPhase = 0 }) => {
    effects.visible = lift + suction > 0.002;
    if (!effects.visible) return;
    for (const { side, mount, beam, heat, edge, cone, pool, pulse } of sets) {
      const flicker = 0.9 + 0.1 * Math.sin(fanPhase * 2 + side);
      const power = lift * flicker * (1 - 0.18 * side * bank);
      mount.position
        .set(side * 1.27, -0.11, -0.84)
        .applyQuaternion(airborne.quaternion)
        .add(airborne.position);
      pool.position.set(side * (1.12 + lift * 1.31) + 0.17 * bank * lift, 0.032, -0.83 - lift * 1.14);
      pulse.position.copy(pool.position);
      pulse.position.y += 0.004;
      mount.visible = lift > 0.006;
      direction.subVectors(pool.position, mount.position);
      beam.scale.set(
        0.84 + 0.23 * power,
        Math.max(0.05, direction.length() - 0.08),
        0.84 + 0.23 * power,
      );
      mount.quaternion.setFromUnitVectors(up, direction.normalize());
      heat.material.opacity = 0.86 * power;
      edge.material.opacity = 0.33 * power;
      cone.material.opacity = 0.16 * power;
      pool.material.opacity = 0.77 * power + 0.52 * suction;
      pool.scale.set(0.62 + 0.47 * power, 0.83 + 0.65 * power, 1);
      const cycle = (((fanPhase * 0.085) % 1) + 1) % 1;
      pulse.scale.setScalar(suction > 0 ? 0.4 + 0.57 * (1 - cycle) : 0.42 + 0.5 * cycle);
      pulse.material.opacity = (0.71 * suction + 0.37 * power) * Math.sin(cycle * Math.PI);
    }
  };
}
