import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Stars, useTexture, Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useRef, useMemo, Suspense, useState, useEffect } from "react";
import * as THREE from "three";
import {
  PLANETS,
  SUN,
  type BodyId,
  type PlanetData,
  type PlanetId,
} from "../../data/planets";

// Ref compartido para que cada planeta deje su posicion mundial accesible
// al CameraRig — asi la camara puede seguir al planeta en su orbita.
type PositionsRef = React.MutableRefObject<Partial<Record<BodyId, THREE.Vector3>>>;

/**
 * Sistema solar interactivo: 8 planetas + Sol + asteroides + lunas.
 * - Cada planeta es clicable y devuelve su id al componente padre.
 * - La camara hace fly-to suave hacia el planeta seleccionado.
 * - Las texturas reales (NASA via mirror) se cargan con useTexture y Suspense.
 *
 * @ai-assisted Estructura propuesta por Claude (Opus 4.7). Datos cientificos
 * cruzados con NASA Planetary Fact Sheet por el autor.
 */

const URL_MOON_TEX =
  "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg";
const URL_EARTH_CLOUDS =
  "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthcloudmap.jpg";

type Props = {
  selectedId: BodyId | null;
  onSelect: (id: BodyId | null) => void;
};

// === Sol ===
function Sun({
  onClick,
  isSelected,
}: {
  onClick: () => void;
  isSelected: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const c1 = useRef<THREE.Mesh>(null);
  const c2 = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.06;
    const t = performance.now() * 0.001;
    if (c1.current) {
      c1.current.rotation.y -= delta * 0.04;
      const s = 1 + Math.sin(t) * 0.04;
      c1.current.scale.set(s, s, s);
    }
    if (c2.current) {
      c2.current.rotation.y += delta * 0.02;
      const s = 1 + Math.cos(t * 1.3) * 0.06;
      c2.current.scale.set(s, s, s);
    }
  });
  return (
    <group>
      <mesh
        ref={ref}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "default")}
      >
        <sphereGeometry args={[1.4, 64, 64]} />
        <meshStandardMaterial
          color="#ffb14a"
          emissive="#ff7a1a"
          emissiveIntensity={3.0}
          roughness={1}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={c1}>
        <sphereGeometry args={[1.65, 48, 48]} />
        <meshBasicMaterial
          color="#ffc46c"
          transparent
          opacity={0.22}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={c2}>
        <sphereGeometry args={[1.95, 32, 32]} />
        <meshBasicMaterial
          color="#ffd28a"
          transparent
          opacity={0.09}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* Etiqueta flotante del Sol — solo al hacer click */}
      {isSelected && (
        <Html
          position={[0, 2.4, 0]}
          center
          distanceFactor={4}
          zIndexRange={[10, 0]}
        >
          <div
            className="px-3 py-1.5 rounded-lg font-mono whitespace-nowrap pointer-events-none backdrop-blur-md"
            style={{
              color: "#ffb14a",
              background: "rgba(20,8,0,0.85)",
              border: "1.5px solid #ffb14a",
              boxShadow: "0 0 28px rgba(255,177,74,0.7)",
              textShadow: "0 0 10px rgba(255,177,74,0.7)",
            }}
          >
            <div className="text-[9px] uppercase tracking-[0.25em] opacity-70 text-center">
              Star · ☉
            </div>
            <div className="text-base font-bold tracking-wider text-center mt-0.5">
              SUN
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// === Anillo orbital ===
function OrbitLine({
  radius,
  highlight = false,
}: {
  radius: number;
  highlight?: boolean;
}) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return pts;
  }, [radius]);
  const geom = useMemo(
    () => new THREE.BufferGeometry().setFromPoints(points),
    [points],
  );
  return (
    <line>
      <primitive attach="geometry" object={geom} />
      <lineBasicMaterial
        color={highlight ? "#e040fb" : "#b388ff"}
        transparent
        opacity={highlight ? 0.5 : 0.16}
        toneMapped={false}
      />
    </line>
  );
}

// === Cinturon de asteroides ===
function AsteroidBelt({
  inner = 6.4,
  outer = 7.1,
  count = 380,
}: {
  inner?: number;
  outer?: number;
  count?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const asteroids = useMemo(() => {
    const arr: { x: number; z: number; y: number; r: number; rot: number }[] =
      [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = inner + Math.random() * (outer - inner);
      arr.push({
        x: Math.cos(a) * dist,
        z: Math.sin(a) * dist,
        y: (Math.random() - 0.5) * 0.18,
        r: 0.012 + Math.random() * 0.018,
        rot: Math.random() * Math.PI,
      });
    }
    return arr;
  }, [inner, outer, count]);
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.05;
  });
  return (
    <group ref={groupRef}>
      {asteroids.map((a, i) => (
        <mesh key={i} position={[a.x, a.y, a.z]} rotation={[0, a.rot, 0]}>
          <dodecahedronGeometry args={[a.r, 0]} />
          <meshStandardMaterial
            color="#7a6a60"
            emissive="#2a201a"
            emissiveIntensity={0.18}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

// === Una luna en orbita alrededor del planeta ===
function MoonOrbit({
  cfg,
  planetRadius,
}: {
  cfg: PlanetData["moons"][number];
  planetRadius: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * cfg.speed;
    if (moonRef.current) moonRef.current.rotation.y += delta * 0.5;
  });
  return (
    <group ref={ref}>
      <mesh
        ref={moonRef}
        position={[planetRadius * cfg.orbitFactor, 0, 0]}
      >
        <sphereGeometry args={[planetRadius * cfg.radiusFactor, 24, 24]} />
        <meshStandardMaterial
          color={cfg.color}
          roughness={1}
          metalness={0.02}
          emissive={cfg.color}
          emissiveIntensity={0.08}
        />
      </mesh>
    </group>
  );
}

// === Planeta texturizado (todos los planetas) ===
function TexturedPlanet({
  cfg,
  isSelected,
  onClick,
  isEarth,
  positionsRef,
}: {
  cfg: PlanetData;
  isSelected: boolean;
  onClick: (id: BodyId) => void;
  isEarth: boolean;
  positionsRef: PositionsRef;
}) {
  const orbitRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const texture = useTexture(cfg.textureUrl as string);
  const cloudsTex = isEarth ? useTexture(URL_EARTH_CLOUDS) : null;

  // Inicializamos el slot del planeta en el ref compartido una sola vez
  if (!positionsRef.current[cfg.id]) {
    positionsRef.current[cfg.id] = new THREE.Vector3();
  }

  useFrame((_, delta) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * cfg.speed;
    }
    if (planetRef.current) planetRef.current.rotation.y += delta * 0.55;
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.78;

    // Posicion mundial actual del planeta — la usa el CameraRig
    if (planetRef.current && positionsRef.current[cfg.id]) {
      planetRef.current.getWorldPosition(positionsRef.current[cfg.id]!);
    }
  });

  return (
    <group ref={orbitRef}>
      <group position={[cfg.orbit, 0, 0]} rotation={[0, 0, cfg.tilt]}>
        <mesh
          ref={planetRef}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            onClick(cfg.id);
          }}
          onPointerOver={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "default")}
        >
          <sphereGeometry args={[cfg.radius, 48, 48]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.85}
            metalness={0.04}
            emissive={cfg.emissive}
            emissiveIntensity={cfg.emissiveIntensity}
          />
        </mesh>

        {/* Nubes — solo Tierra */}
        {isEarth && cloudsTex && (
          <mesh ref={cloudsRef}>
            <sphereGeometry args={[cfg.radius * 1.015, 48, 48]} />
            <meshStandardMaterial
              map={cloudsTex}
              transparent
              opacity={0.5}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Atmosfera */}
        {cfg.atmosphere && (
          <mesh>
            <sphereGeometry
              args={[cfg.radius * cfg.atmosphere.scale, 32, 32]}
            />
            <meshBasicMaterial
              color={cfg.atmosphere.color}
              transparent
              opacity={cfg.atmosphere.opacity}
              side={THREE.BackSide}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Anillos */}
        {cfg.ring && (
          <mesh rotation={[cfg.ring.tilt, 0, 0]}>
            <ringGeometry args={[cfg.ring.inner, cfg.ring.outer, 128]} />
            <meshBasicMaterial
              color={cfg.ring.color}
              transparent
              opacity={cfg.ring.opacity}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Lunas */}
        {cfg.moons.map((m) => (
          <MoonOrbit key={m.name} cfg={m} planetRadius={cfg.radius} />
        ))}

        {/* Etiqueta flotante con el nombre — SOLO en click (isSelected) */}
        {isSelected && (
          <Html
            position={[0, cfg.radius + 0.45, 0]}
            center
            distanceFactor={4}
            zIndexRange={[10, 0]}
          >
            <div
              className="px-3 py-1.5 rounded-lg font-mono whitespace-nowrap pointer-events-none backdrop-blur-md"
              style={{
                color: cfg.theme.primary,
                background: "rgba(0,0,4,0.85)",
                border: `1.5px solid ${cfg.theme.primary}`,
                boxShadow: `0 0 24px ${cfg.theme.glow}`,
                textShadow: `0 0 10px ${cfg.theme.glow}`,
              }}
            >
              <div className="text-[9px] uppercase tracking-[0.25em] opacity-70 text-center">
                Planet · {cfg.symbol}
              </div>
              <div className="text-base font-bold tracking-wider text-center mt-0.5">
                {cfg.name.en.toUpperCase()}
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

// === Camera rig — mueve camara suavemente al planeta seleccionado ===
function CameraRig({
  selectedId,
  positionsRef,
}: {
  selectedId: BodyId | null;
  positionsRef: PositionsRef;
}) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 5, 13));

  useFrame(() => {
    if (selectedId === "sun") {
      // Vista cercana del Sol — el Sol no orbita, posicion fija
      desiredPos.current.set(0, 2.5, 5.5);
      target.current.set(0, 0, 0);
    } else if (selectedId) {
      const planet = PLANETS.find((p) => p.id === selectedId);
      const pos = positionsRef.current[selectedId];
      if (planet && pos) {
        // Distancia proporcional al radio del planeta
        const dist = planet.radius * 8 + 1.8;
        // Offset relativo al planeta — la camara persigue al planeta
        // manteniendo este offset, asi orbita con el.
        desiredPos.current.set(
          pos.x + dist * 0.55,
          dist * 0.5,
          pos.z + dist * 0.85,
        );
        target.current.copy(pos);
      }
    } else {
      desiredPos.current.set(0, 5, 13);
      target.current.set(0, 0, 0);
    }
    camera.position.lerp(desiredPos.current, 0.06);
    camera.lookAt(target.current);
  });

  return null;
}

// === Escena principal ===
function SolarScene({ selectedId, onSelect }: Props) {
  // Ref compartido con la posicion mundial actual de cada cuerpo.
  // Cada TexturedPlanet la actualiza en su useFrame; el CameraRig la lee
  // para que la camara persiga al planeta mientras orbita.
  const positionsRef = useRef<Partial<Record<BodyId, THREE.Vector3>>>({
    sun: new THREE.Vector3(0, 0, 0),
  });

  return (
    <>
      <color attach="background" args={["#000004"]} />
      <ambientLight intensity={0.08} />
      <pointLight
        position={[0, 0, 0]}
        intensity={140}
        decay={2}
        color="#ffd28a"
      />

      <Stars
        radius={140}
        depth={80}
        count={6000}
        factor={6}
        fade
        saturation={0.5}
        speed={0.4}
      />

      <Sun
        onClick={() => onSelect("sun")}
        isSelected={selectedId === "sun"}
      />

      {/* Orbitas */}
      {PLANETS.map((p) => (
        <OrbitLine
          key={`orbit-${p.id}`}
          radius={p.orbit}
          highlight={selectedId === p.id}
        />
      ))}

      {/* Planetas */}
      {PLANETS.map((p) => (
        <Suspense key={p.id} fallback={null}>
          <TexturedPlanet
            cfg={p}
            isSelected={selectedId === p.id}
            onClick={onSelect}
            isEarth={p.id === "earth"}
            positionsRef={positionsRef}
          />
        </Suspense>
      ))}

      <AsteroidBelt inner={6.4} outer={7.1} count={420} />

      <CameraRig selectedId={selectedId} positionsRef={positionsRef} />

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={28}
        autoRotate={!selectedId}
        autoRotateSpeed={0.28}
        enabled={!selectedId}
      />

      <EffectComposer>
        <Bloom
          intensity={1.4}
          luminanceThreshold={0.5}
          luminanceSmoothing={0.22}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export default function SolarSystem3D({ selectedId, onSelect }: Props) {
  return (
    <div className="w-full h-[480px] rounded-2xl overflow-hidden border border-saber-blue/30 bg-space-950 relative">
      <Canvas
        camera={{ position: [0, 5, 13], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        onPointerMissed={() => onSelect(null)}
      >
        <Suspense fallback={null}>
          <SolarScene selectedId={selectedId} onSelect={onSelect} />
        </Suspense>
      </Canvas>

      {/* HUD esquinas */}
      <div className="pointer-events-none absolute inset-0 select-none">
        <div className="absolute top-3 left-3 text-[10px] font-mono text-saber-blue/80 tracking-widest">
          SECTOR · HELIOSPHERE
        </div>
        <div className="absolute top-3 right-3 text-[10px] font-mono text-imperial/80 tracking-widest">
          {selectedId ? `TARGET · ${selectedId.toUpperCase()}` : "MODE · TOUR"}
        </div>
        <div className="absolute bottom-3 left-3 text-[10px] font-mono text-saber-blue/60">
          8 PLANETS · 1 STAR · ASTEROID BELT · click a body
        </div>
        <div className="absolute bottom-3 right-3 text-[10px] font-mono text-saber-blue/60">
          drag · zoom · click empty space to reset
        </div>
      </div>
    </div>
  );
}
