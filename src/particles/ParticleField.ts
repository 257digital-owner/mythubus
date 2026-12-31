import * as THREE from "three";

export function createParticleField(
  weather: "rain" | "mist" | "crystal" | "storm" | "sparks" | "cosmic",
  density: number,
  accent: string
) {
  const group = new THREE.Group();
  const count = density;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = Math.random() * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    speeds[i] = 0.35 + Math.random() * 1.25;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: accent,
    size: weather === "rain" ? 0.025 : 0.065,
    transparent: true,
    opacity: weather === "mist" ? 0.16 : 0.58,
    blending: weather === "mist" ? THREE.NormalBlending : THREE.AdditiveBlending,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  points.userData = { weather, speeds };
  group.add(points);
  return group;
}

export function animateParticleField(group: THREE.Group, delta: number) {
  const points = group.children[0] as THREE.Points;
  if (!points) return;
  const positions = (points.geometry as THREE.BufferGeometry).getAttribute("position") as THREE.BufferAttribute;
  const { weather, speeds } = points.userData as { weather: string; speeds: Float32Array };
  for (let i = 0; i < positions.count; i += 1) {
    if (weather === "rain" || weather === "storm") {
      positions.setY(i, positions.getY(i) - speeds[i] * delta * 5);
      if (positions.getY(i) < 0) positions.setY(i, 10);
    } else if (weather === "cosmic" || weather === "crystal") {
      positions.setY(i, positions.getY(i) + Math.sin(performance.now() * 0.001 + i) * delta * 0.08);
      positions.setX(i, positions.getX(i) + Math.cos(performance.now() * 0.0004 + i) * delta * 0.05);
    } else {
      positions.setX(i, positions.getX(i) + speeds[i] * delta * 0.08);
      if (positions.getX(i) > 17) positions.setX(i, -17);
    }
  }
  positions.needsUpdate = true;
}
