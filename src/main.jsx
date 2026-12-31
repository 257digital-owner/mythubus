import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import { BrandConfig } from "./branding/BrandConfig";
import { BrandLogo } from "./branding/BrandLogo";
import { BrandSignature } from "./branding/BrandSignature";
import { BrandLoadingScreen } from "./branding/BrandLoadingScreen";
import { BrandCredits } from "./branding/BrandCredits";
import { AtmosphereConfig } from "./atmosphere/AtmosphereConfig";
import { createParticleField, animateParticleField } from "./particles/ParticleField";
import { createSpriteEffect, animateSpriteEffect } from "./effects/SpriteEffect";
import { createAncientSwitch, createArtifact, createMechanism } from "./environment/WorldProps";
import "./styles.css";

const dimensions = [
  { name: "The Last City", tone: "AURELION // 2189", sky: "#07101e", fog: "#17243b", accent: "#42dcff", ground: "#101827", kind: "city" },
  { name: "The Eternal Kingdom", tone: "ROYAL REALM", sky: "#0d0817", fog: "#27152d", accent: "#d77cff", ground: "#201426", kind: "kingdom" },
  { name: "The Hollow", tone: "BELOW THE SURFACE", sky: "#02080b", fog: "#082429", accent: "#42f4d0", ground: "#0a1719", kind: "hollow" },
  { name: "The Fracture", tone: "REALITY UNSTABLE", sky: "#12051d", fog: "#28113c", accent: "#c64cff", ground: "#190d24", kind: "fracture" },
  { name: "The Experiment", tone: "PROJECT MYTHUBUS", sky: "#09101a", fog: "#152536", accent: "#63aaff", ground: "#111923", kind: "facility" },
  { name: "The Origin", tone: "THE DIMENSIONAL SOURCE", sky: "#090512", fog: "#1a0928", accent: "#e7b5ff", ground: "#100817", kind: "origin" }
];

const mainMenuItems = ["NEW GAME", "CONTINUE", "SETTINGS", "CREDITS", "EXIT"];

function makeHuman(color = 0x26344d, accent = 0x55d7ff) {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x9e7e70, roughness: 0.72 });
  const armor = new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.42 });
  const glow = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.4 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.78, 5, 10), armor);
  body.position.y = 1.22;
  body.castShadow = true;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 12), skin);
  head.position.y = 2.05;
  head.castShadow = true;
  group.add(head);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.62, 4, 8), armor);
    arm.position.set(side * 0.52, 1.22, 0);
    arm.rotation.z = side * 0.12;
    arm.castShadow = true;
    arm.name = side < 0 ? "leftArm" : "rightArm";
    group.add(arm);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.48), armor);
    foot.position.set(side * 0.22, 0.12, 0.12);
    foot.castShadow = true;
    group.add(foot);
  }
  const rune = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 24), glow);
  rune.position.set(0, 1.25, 0.39);
  rune.rotation.x = Math.PI / 2;
  group.add(rune);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.15, 0.09), glow);
  blade.position.set(0.62, 1.05, 0.18);
  blade.rotation.z = -0.48;
  blade.castShadow = true;
  group.add(blade);
  return group;
}

function makePortal(accent) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.08, 12, 48),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.95 })
  );
  ring.rotation.y = 0;
  group.add(ring);
  for (let i = 0; i < 3; i += 1) {
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(0.65 + i * 0.22, 0.69 + i * 0.22, 48),
      new THREE.MeshBasicMaterial({ color: i % 2 ? "#c97cff" : accent, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    inner.position.z = -0.02 - i * 0.03;
    group.add(inner);
  }
  return group;
}

function GameCanvas({ dimensionIndex, onExit, quality, reducedFlash }) {
  const mountRef = useRef(null);
  const dimension = dimensions[dimensionIndex];
  const [health, setHealth] = useState(100);
  const [objective, setObjective] = useState("Find the portal mechanism");
  const [dialogue, setDialogue] = useState(null);
  const [bossHealth, setBossHealth] = useState(100);
  const [paused, setPaused] = useState(false);
  const stateRef = useRef({ health: 100, bossHealth: 100, enemies: [], keys: {}, attacking: false, puzzleSolved: false });

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(dimension.sky);
    const atmosphere = AtmosphereConfig[dimensionIndex];
    new THREE.TextureLoader().load(atmosphere.background, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      scene.background = texture;
    });
    scene.fog = new THREE.FogExp2(dimension.fog, dimension.kind === "hollow" ? 0.028 : 0.018);
    const camera = new THREE.PerspectiveCamera(48, mount.clientWidth / mount.clientHeight, 0.1, 140);
    const renderer = new THREE.WebGLRenderer({ antialias: quality !== "LOW", powerPreference: "high-performance" });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === "ULTRA" ? 2 : 1.5));
    renderer.shadowMap.enabled = quality !== "LOW";
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xbad8ff, 0x090611, 1.4);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(dimension.accent, 2.2);
    key.position.set(-8, 14, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(quality === "LOW" ? 512 : 1024, quality === "LOW" ? 512 : 1024);
    scene.add(key);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34, 32, 32),
      new THREE.MeshStandardMaterial({ color: dimension.ground, roughness: 0.38, metalness: dimension.kind === "experiment" ? 0.55 : 0.12 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const atmosphereField = createParticleField(atmosphere.weather, quality === "LOW" ? Math.floor(atmosphere.density * 0.55) : atmosphere.density, atmosphere.accent);
    scene.add(atmosphereField);

    const portalEffect = createSpriteEffect(dimensionIndex === 5 ? "black_hole" : "dimensional_rift", dimension.accent);
    portalEffect.position.set(0, 2.15, -12);
    portalEffect.scale.setScalar(4.8);
    scene.add(portalEffect);

    const artifact = createArtifact(dimension.accent);
    artifact.position.set(5.2, 0, 1.2);
    artifact.rotation.y = 0.25;
    scene.add(artifact);

    const mechanism = createMechanism(dimension.accent);
    mechanism.position.set(0, 0, -8.5);
    scene.add(mechanism);

    const ancientSwitch = createAncientSwitch(dimension.accent);
    ancientSwitch.position.set(-5.2, 0, -1.5);
    scene.add(ancientSwitch);

    const player = makeHuman(dimensionIndex === 4 ? 0x30455e : 0x26344a, dimension.accent);
    player.position.set(0, 0, 7);
    scene.add(player);

    const enemyList = [];
    const enemyNames = dimension.kind === "kingdom" ? ["Fractured Knight", "Void Crawler"] : dimension.kind === "hollow" ? ["Hollow Stalker", "Void Crawler"] : ["Lost Participant", "Architect Sentinel"];
    for (let i = 0; i < 4; i += 1) {
      const enemy = makeHuman(i % 2 ? 0x61213c : 0x3b1d63, i % 2 ? 0xff7c8b : dimension.accent);
      enemy.scale.setScalar(i === 3 ? 1.18 : 0.88);
      enemy.position.set((i - 1.5) * 4.1, 0, -5 - (i % 2) * 2);
      enemy.userData = { hp: i === 3 ? 140 : 70, name: i === 3 ? "Hollow King" : enemyNames[i % enemyNames.length], boss: i === 3 };
      scene.add(enemy);
      enemyList.push(enemy);
    }
    stateRef.current.enemies = enemyList;

    const portal = makePortal(dimension.accent);
    portal.position.set(0, 2.15, -12);
    scene.add(portal);

    const obstacleGroup = new THREE.Group();
    for (let i = 0; i < 18; i += 1) {
      const h = 0.5 + (i % 5) * 0.55;
      const geometry = dimension.kind === "hollow"
        ? new THREE.ConeGeometry(0.34 + (i % 3) * 0.12, h * 1.8, 7)
        : dimension.kind === "fracture"
          ? new THREE.OctahedronGeometry(0.5 + (i % 4) * 0.12)
          : new THREE.BoxGeometry(0.8 + (i % 3) * 0.25, h, 0.8);
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? dimension.accent : (dimension.kind === "kingdom" ? 0x4a3a42 : 0x202936),
        emissive: i % 4 === 0 ? dimension.accent : "#000000",
        emissiveIntensity: i % 4 === 0 ? 0.35 : 0,
        roughness: 0.5,
        metalness: 0.25
      }));
      const angle = (i / 18) * Math.PI * 2;
      const radius = 7 + (i % 4) * 2;
      mesh.position.set(Math.cos(angle) * radius, h * 0.45, Math.sin(angle) * radius - 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      obstacleGroup.add(mesh);
    }
    scene.add(obstacleGroup);

    for (let i = 0; i < (quality === "LOW" ? 35 : 90); i += 1) {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 4, 4),
        new THREE.MeshBasicMaterial({ color: i % 5 ? dimension.accent : "#ffffff", transparent: true, opacity: 0.75 })
      );
      particle.position.set((Math.random() - 0.5) * 30, Math.random() * 8, (Math.random() - 0.5) * 30);
      particle.userData.drift = Math.random() * 0.4 + 0.2;
      scene.add(particle);
    }

    const npc = makeHuman(0x6a4a6f, 0x9ffcff);
    npc.position.set(-5.5, 0, 2);
    npc.scale.setScalar(0.92);
    scene.add(npc);

    let lastFrameTime = performance.now();
    let frameId = 0;
    const keys = stateRef.current.keys;

    const keyDown = (event) => {
      if (event.code === "Escape") setPaused((value) => !value);
      keys[event.code] = true;
      if (event.code === "KeyE" && !dialogue) {
        const npcDistance = player.position.distanceTo(npc.position);
        if (npcDistance < 3) setDialogue({
          name: "Dr. Evelyn Voss",
          text: "The portal is live. Before you cross it, decide what truth you are willing to carry.",
          choices: ["Listen to Evelyn", "Ask about your selection", "Stay silent"]
        });
      }
      if (event.code === "KeyF" || event.code === "Space") attack();
    };
    const keyUp = (event) => { keys[event.code] = false; };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    function attack() {
      if (stateRef.current.attacking) return;
      stateRef.current.attacking = true;
      player.getObjectByName("rightArm")?.rotation.set(-1.2, 0, -0.2);
      let hit = false;
      enemyList.forEach((enemy) => {
        if (enemy.position.distanceTo(player.position) < 2.8) {
          enemy.userData.hp -= 24;
          enemy.position.addScaledVector(enemy.position.clone().sub(player.position).normalize(), 0.24);
          hit = true;
          if (enemy.userData.hp <= 0) {
            scene.remove(enemy);
            enemy.userData.dead = true;
            if (enemy.userData.boss) {
              stateRef.current.bossHealth = 0;
              setBossHealth(0);
              setObjective("The Origin gate is open");
            }
          } else if (enemy.userData.boss) {
            const next = Math.max(0, enemy.userData.hp / 140 * 100);
            stateRef.current.bossHealth = next;
            setBossHealth(next);
          }
        }
      });
      if (hit && !reducedFlash) {
        const flash = new THREE.PointLight("#e8eaff", 4, 5);
        flash.position.copy(player.position).add(new THREE.Vector3(0, 1.4, 0));
        scene.add(flash);
        window.setTimeout(() => scene.remove(flash), 70);
      }
      window.setTimeout(() => {
        player.getObjectByName("rightArm")?.rotation.set(0, 0, 0);
        stateRef.current.attacking = false;
      }, 260);
    }

    const resize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", resize);

    function animate() {
      frameId = window.requestAnimationFrame(animate);
      if (paused) return;
      const now = performance.now();
      const delta = Math.min((now - lastFrameTime) / 1000, 0.033);
      lastFrameTime = now;
      const speed = 5.2 * delta;
      const move = new THREE.Vector3();
      if (keys.KeyW) move.z -= 1;
      if (keys.KeyS) move.z += 1;
      if (keys.KeyA) move.x -= 1;
      if (keys.KeyD) move.x += 1;
      if (move.lengthSq()) {
        move.normalize().multiplyScalar(speed);
        player.position.add(move);
        player.rotation.y = Math.atan2(move.x, move.z);
        player.position.x = THREE.MathUtils.clamp(player.position.x, -13, 13);
        player.position.z = THREE.MathUtils.clamp(player.position.z, -13, 13);
      }

      enemyList.forEach((enemy) => {
        if (enemy.userData.dead) return;
        const distance = enemy.position.distanceTo(player.position);
        if (distance < 8 && distance > 1.35) {
          const toward = player.position.clone().sub(enemy.position).normalize();
          enemy.position.addScaledVector(toward, delta * (enemy.userData.boss ? 1.15 : 0.85));
          enemy.rotation.y = Math.atan2(toward.x, toward.z);
        } else if (distance <= 1.35 && Math.random() < 0.012) {
          const next = Math.max(15, stateRef.current.health - (enemy.userData.boss ? 8 : 4));
          stateRef.current.health = next;
          setHealth(next);
        }
      });

      portal.rotation.z += delta * 0.35;
      portal.children.forEach((child, index) => {
        if (index > 0) child.rotation.z += delta * (index % 2 ? 0.7 : -0.55);
      });
      animateParticleField(atmosphereField, delta);
      animateSpriteEffect(portalEffect, delta);
      portalEffect.lookAt(camera.position);
      artifact.rotation.y += delta * 0.55;
      mechanism.children.forEach((child) => {
        if (child.userData.rotator) child.rotation.z += delta * child.userData.rotator;
      });
      ancientSwitch.children.forEach((child) => {
        if (child.material && child.material.isMeshBasicMaterial) child.rotation.z += delta * 0.18;
      });
      scene.traverse((object) => {
        if (object.isMesh && object.geometry.type === "SphereGeometry" && object.userData.drift) {
          object.position.y += object.userData.drift * delta * 0.35;
          if (object.position.y > 8) object.position.y = 0;
        }
      });
      if (player.position.distanceTo(portal.position) < 1.8 && stateRef.current.puzzleSolved) {
        setObjective("Dimension portal ready");
      }

      const desired = player.position.clone().add(new THREE.Vector3(7.2, 5.2, 9.2));
      camera.position.lerp(desired, 1 - Math.pow(0.001, delta));
      camera.lookAt(player.position.clone().add(new THREE.Vector3(0, 1.1, -1.2)));
      renderer.render(scene, camera);
    }
    animate();
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("resize", resize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, [dimensionIndex, quality, reducedFlash, paused]);

  const solvePuzzle = () => {
    stateRef.current.puzzleSolved = true;
    setObjective("Portal mechanism restored");
  };

  const touchMove = (direction) => {
    const keyMap = { up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD" };
    stateRef.current.keys[keyMap[direction]] = true;
    window.setTimeout(() => { stateRef.current.keys[keyMap[direction]] = false; }, 150);
  };

  return (
    <div className="game-shell">
      <div ref={mountRef} className="game-canvas" />
      <div className="hud">
        <div className="participant-status">
          <span>PARTICIPANT</span>
          <div className="health-track"><span style={{ width: `${health}%` }} /></div>
          <small>{health}%</small>
        </div>
        <div className="objective"><span>OBJECTIVE</span><strong>{objective}</strong></div>
        <button className="hud-menu" onClick={() => setPaused(true)} aria-label="Open pause menu">II</button>
      </div>
      {dimensionIndex === 4 && (
        <div className="boss-hud"><span>ARCHITECT EXECUTIONER</span><div><i style={{ width: `${bossHealth}%` }} /></div></div>
      )}
      <div className="interaction" onClick={solvePuzzle}>E&nbsp; RESTORE MECHANISM</div>
      <div className="touch-controls" aria-label="Touch controls">
        <div className="touch-pad">
          <button onPointerDown={() => touchMove("up")}>▲</button>
          <button onPointerDown={() => touchMove("left")}>◀</button>
          <button onPointerDown={() => touchMove("down")}>▼</button>
          <button onPointerDown={() => touchMove("right")}>▶</button>
        </div>
        <button className="touch-attack" onPointerDown={() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }))}>ATTACK</button>
      </div>
      {dialogue && (
        <div className="dialogue-card" role="dialog" aria-label="Dialogue">
          <span>{dialogue.name}</span>
          <p>{dialogue.text}</p>
          {dialogue.choices.map((choice) => (
            <button key={choice} onClick={() => setDialogue(null)}>{choice}</button>
          ))}
        </div>
      )}
      {paused && (
        <div className="pause-menu">
          <BrandLogo compact />
          <h2>PAUSED</h2>
          <button onClick={() => setPaused(false)}>RESUME</button>
          <button onClick={() => setPaused(false)}>SETTINGS</button>
          <button onClick={() => setPaused(false)}>GAME INFORMATION</button>
          <button onClick={onExit}>RETURN TO TITLE</button>
          <BrandSignature compact />
        </div>
      )}
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState("menu");
  const [dimensionIndex, setDimensionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState("HIGH");
  const [reducedFlash, setReducedFlash] = useState(false);
  const [selected, setSelected] = useState(0);

  const enterGame = (index = dimensionIndex) => {
    setLoading(true);
    setProgress(12);
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min(100, value + 11);
        if (next >= 100) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            setLoading(false);
            setDimensionIndex(index);
            setScreen("game");
          }, 180);
        }
        return next;
      });
    }, 90);
  };

  if (loading) return <BrandLoadingScreen dimension={dimensions[dimensionIndex].name} progress={progress} />;

  if (screen === "credits") return <BrandCredits onClose={() => setScreen("menu")} />;
  if (screen === "game") return <GameCanvas dimensionIndex={dimensionIndex} quality={quality} reducedFlash={reducedFlash} onExit={() => setScreen("menu")} />;

  if (screen === "settings") {
    return (
      <div className="overlay-screen settings-screen">
        <button className="back-button" onClick={() => setScreen("menu")}>BACK</button>
        <h1>SETTINGS</h1>
        <label>QUALITY
          <select value={quality} onChange={(event) => setQuality(event.target.value)}>
            {["LOW", "MEDIUM", "HIGH", "ULTRA"].map((level) => <option key={level}>{level}</option>)}
          </select>
        </label>
        <label className="toggle-row">REDUCED FLASH
          <input type="checkbox" checked={reducedFlash} onChange={(event) => setReducedFlash(event.target.checked)} />
        </label>
        <BrandSignature compact />
      </div>
    );
  }

  if (screen === "dimensions") {
    return (
      <div className="dimensions-screen">
        <button className="back-button" onClick={() => setScreen("menu")}>BACK</button>
        <h1>DIMENSIONAL ATLAS</h1>
        <p>Select an accessible trial dimension</p>
        <div className="dimension-grid">
          {dimensions.map((item, index) => (
            <button key={item.name} className={dimensionIndex === index ? "active" : ""} onClick={() => enterGame(index)}>
              <span>0{index + 1}</span>
              <strong>{item.name}</strong>
              <small>{item.tone}</small>
            </button>
          ))}
        </div>
        <BrandSignature compact />
      </div>
    );
  }

  return (
    <main className="main-menu" style={{ "--portal-accent": dimensions[dimensionIndex].accent, "--brand-background": `url("${BrandConfig.paths.brandBackground}")` }}>
      <div className="cosmos">
        <div className="portal-ring ring-one" /><div className="portal-ring ring-two" /><div className="portal-core" />
      </div>
      <div className="menu-brand">
        <BrandLogo />
        <p>{BrandConfig.subtitle}</p>
        <BrandSignature />
      </div>
      <nav className="main-actions" aria-label="Main menu">
        {mainMenuItems.map((item, index) => (
          <button
            key={item}
            className={selected === index ? "selected" : ""}
            onMouseEnter={() => setSelected(index)}
            onClick={() => {
              if (index === 0) setScreen("dimensions");
              if (index === 1) enterGame(dimensionIndex);
              if (index === 2) setScreen("settings");
              if (index === 3) setScreen("credits");
              if (index === 4) window.close();
            }}
          >
            <span>{item}</span>
          </button>
        ))}
      </nav>
      <div className="tagline">{BrandConfig.tagline}</div>
      <small className="copyright">{BrandConfig.copyright}</small>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
