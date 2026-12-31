import * as THREE from "three";

export function createAncientSwitch(accent: string) {
  const group = new THREE.Group();
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.58, 0.92, 8),
    new THREE.MeshStandardMaterial({ color: 0x363a43, roughness: 0.58, metalness: 0.38 })
  );
  pedestal.position.y = 0.46;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.035, 8, 24),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  ring.position.y = 0.95;
  ring.rotation.x = Math.PI / 2;
  group.add(pedestal, ring);
  group.userData = { type: "ancient-switch", active: false };
  return group;
}

export function createArtifact(accent: string) {
  const group = new THREE.Group();
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36),
    new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.2, metalness: 0.25, roughness: 0.18 })
  );
  crystal.position.y = 0.55;
  group.add(crystal);
  const light = new THREE.PointLight(accent, 1.4, 4);
  light.position.y = 0.55;
  group.add(light);
  group.userData = { type: "artifact", collected: false };
  return group;
}

export function createMechanism(accent: string) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 1, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0x252d39, roughness: 0.35, metalness: 0.65 })
  );
  base.position.y = 0.21;
  group.add(base);
  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55 + i * 0.08, 0.035, 6, 32),
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#c97cff" : accent, transparent: true, opacity: 0.8 })
    );
    ring.position.y = 0.55 + i * 0.18;
    ring.rotation.x = Math.PI / 2;
    ring.userData.rotator = i % 2 ? 0.7 : -0.5;
    group.add(ring);
  }
  group.userData = { type: "mechanism", solved: false };
  return group;
}
