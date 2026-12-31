import * as THREE from "three";

export type SpriteEffectName = "void_energy" | "fire" | "lightning" | "healing" | "poison" | "ice" | "impact_burst" | "weapon_trail" | "dimensional_rift" | "black_hole";

export function createSpriteEffect(name: SpriteEffectName, accent = "#66efff") {
  const folder = ["dimensional_rift", "black_hole"].includes(name)
    ? "portals"
    : ["impact_burst", "weapon_trail"].includes(name)
      ? "combat"
      : ["fire", "lightning", "ice", "healing", "poison", "void_energy"].includes(name)
        ? "elements"
        : "magic";
  const texture = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}assets/sprites/${folder}/${name}_8f.png`);
  texture.repeat.set(1 / 8, 1);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    color: accent,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.userData = { texture, frame: 0, elapsed: 0, fps: 12 };
  sprite.scale.setScalar(2.4);
  return sprite;
}

export function animateSpriteEffect(sprite: THREE.Sprite, delta: number) {
  const data = sprite.userData as { texture: THREE.Texture; frame: number; elapsed: number; fps: number };
  data.elapsed += delta;
  if (data.elapsed >= 1 / data.fps) {
    data.elapsed = 0;
    data.frame = (data.frame + 1) % 8;
    data.texture.offset.x = data.frame / 8;
  }
}
