import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import * as THREE from "three";

const COLORS = {
  night: "#061d19",
  emerald: "#0b5141",
  emeraldDark: "#063d32",
  gold: "#d6b36a",
  goldLight: "#f3d896",
  ivory: "#fff8ea",
};

// How long the doors take to swing fully open or closed, in seconds.
const DOOR_SWING_SECONDS = 2.2;
const DOOR_OPEN_ANGLE = Math.PI * 0.61;
// Longest step one frame may advance the doors, so a slow frame never makes them jump.
const MAX_DOOR_STEP = 0.1;

// Starts gently, speeds up, then settles: the way a heavy door moves.
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function createDoorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  const gradient = context.createLinearGradient(0, 0, 512, 1024);
  gradient.addColorStop(0, "#0b5141");
  gradient.addColorStop(0.5, "#063d32");
  gradient.addColorStop(1, "#082e27");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 1024);

  context.strokeStyle = "rgba(214,179,106,0.42)";
  context.lineWidth = 3;
  for (let y = 100; y < 960; y += 164) {
    for (let x = 84; x < 470; x += 172) {
      context.save();
      context.translate(x, y);
      context.rotate(Math.PI / 4);
      context.strokeRect(-48, -48, 96, 96);
      context.rotate(Math.PI / 4);
      context.strokeRect(-48, -48, 96, 96);
      context.beginPath();
      context.arc(0, 0, 19, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }
  }

  const random = seededRandom(43);
  for (let index = 0; index < 900; index += 1) {
    context.fillStyle = `rgba(255,248,234,${random() * 0.035})`;
    context.fillRect(random() * 512, random() * 1024, 1, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createStoneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);
  const random = seededRandom(19);
  context.fillStyle = "#0a352d";
  context.fillRect(0, 0, 512, 512);

  for (let index = 0; index < 9000; index += 1) {
    const light = random() > 0.5;
    context.fillStyle = light ? "rgba(214,179,106,0.025)" : "rgba(0,0,0,0.035)";
    const size = random() * 2 + 0.5;
    context.fillRect(random() * 512, random() * 512, size, size);
  }

  context.strokeStyle = "rgba(214,179,106,0.09)";
  context.lineWidth = 2;
  for (let index = 0; index <= 8; index += 1) {
    context.beginPath();
    context.moveTo(0, index * 64);
    context.lineTo(512, index * 64);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
}

function traceArch(path: THREE.Path, width: number, height: number, base: number) {
  path.moveTo(-width / 2, base);
  path.lineTo(-width / 2, base + height * 0.55);
  path.bezierCurveTo(
    -width / 2,
    base + height * 0.76,
    -width * 0.24,
    base + height * 0.91,
    0,
    base + height,
  );
  path.bezierCurveTo(
    width * 0.24,
    base + height * 0.91,
    width / 2,
    base + height * 0.76,
    width / 2,
    base + height * 0.55,
  );
  path.lineTo(width / 2, base);
  path.closePath();
}

function ArchFrame({
  width,
  height,
  position,
  color = COLORS.gold,
  depth = 0.45,
}: {
  width: number;
  height: number;
  position: [number, number, number];
  color?: string;
  depth?: number;
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    traceArch(shape, width, height, 0);
    const hole = new THREE.Path();
    traceArch(hole, width - 0.72, height - 0.62, 0.18);
    shape.holes.push(hole);
    return new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.055,
      bevelThickness: 0.055,
      curveSegments: 28,
    });
  }, [depth, height, width]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={position} castShadow receiveShadow>
      <meshStandardMaterial color={color} metalness={0.72} roughness={0.3} />
    </mesh>
  );
}

function DoorPanel({
  side,
  progress,
}: {
  side: "left" | "right";
  /** 0 = closed, 1 = fully open; advanced by the scene's stepper. */
  progress: RefObject<number>;
}) {
  const hinge = useRef<THREE.Group>(null);
  const texture = useMemo(createDoorTexture, []);
  const width = 3.08;
  const height = 7.55;
  const direction = side === "left" ? 1 : -1;

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    if (!hinge.current) return;
    hinge.current.rotation.y = direction * DOOR_OPEN_ANGLE * easeInOutCubic(progress.current);
  });

  return (
    <group
      ref={hinge}
      position={[side === "left" ? -width : width, -2.04, 0.2]}
    >
      <group position={[side === "left" ? width / 2 : -width / 2, 0, 0]}>
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, 0.28]} />
          <meshStandardMaterial
            map={texture}
            color={COLORS.emerald}
            metalness={0.42}
            roughness={0.4}
          />
        </mesh>

        {[-width / 2 + 0.12, width / 2 - 0.12].map((x) => (
          <mesh key={x} position={[x, height / 2, 0.19]} castShadow>
            <boxGeometry args={[0.095, height - 0.12, 0.08]} />
            <meshStandardMaterial color={COLORS.gold} metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        {[0.13, height - 0.13].map((y) => (
          <mesh key={y} position={[0, y, 0.19]} castShadow>
            <boxGeometry args={[width - 0.12, 0.095, 0.08]} />
            <meshStandardMaterial color={COLORS.gold} metalness={0.8} roughness={0.25} />
          </mesh>
        ))}

        <mesh position={[0, height * 0.7, 0.2]} castShadow>
          <torusGeometry args={[0.72, 0.035, 10, 48]} />
          <meshStandardMaterial color={COLORS.gold} metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, height * 0.28, 0.2]} castShadow>
          <torusGeometry args={[0.72, 0.035, 10, 48]} />
          <meshStandardMaterial color={COLORS.gold} metalness={0.85} roughness={0.22} />
        </mesh>

        <group
          position={[
            side === "left" ? width / 2 - 0.38 : -width / 2 + 0.38,
            height * 0.47,
            0.31,
          ]}
        >
          <mesh castShadow>
            <torusGeometry args={[0.16, 0.035, 12, 32]} />
            <meshStandardMaterial
              color={COLORS.goldLight}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0, 0.16, -0.04]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color={COLORS.gold} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Lantern({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  return (
    <Float
      speed={reducedMotion ? 0 : 1.15}
      rotationIntensity={reducedMotion ? 0 : 0.08}
      floatIntensity={reducedMotion ? 0 : 0.24}
      position={position}
    >
      <group>
        <mesh castShadow>
          <cylinderGeometry args={[0.26, 0.35, 0.78, 6]} />
          <meshStandardMaterial
            color={COLORS.goldLight}
            emissive={COLORS.gold}
            emissiveIntensity={2.8}
            transparent
            opacity={0.86}
          />
        </mesh>
        {[-0.46, 0.46].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <coneGeometry args={[0.39, 0.22, 6]} />
            <meshStandardMaterial color={COLORS.gold} metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0.68, 0]}>
          <torusGeometry args={[0.12, 0.025, 8, 20]} />
          <meshStandardMaterial color={COLORS.gold} metalness={0.85} roughness={0.2} />
        </mesh>
        <pointLight color={COLORS.goldLight} intensity={12} distance={6} decay={2} />
      </group>
    </Float>
  );
}

function Crescent() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 1, Math.PI / 2, Math.PI * 1.5, false);
    shape.absarc(0.42, 0, 0.84, Math.PI * 1.5, Math.PI / 2, true);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 3,
      curveSegments: 48,
    });
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={[-4.6, 5.4, -5.5]} rotation={[0, 0, -0.2]}>
      <meshStandardMaterial
        color={COLORS.goldLight}
        emissive={COLORS.gold}
        emissiveIntensity={2}
        metalness={0.4}
        roughness={0.25}
      />
    </mesh>
  );
}

function GoldenDust({ reducedMotion }: { reducedMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const random = seededRandom(71);
    const values = new Float32Array(210 * 3);
    for (let index = 0; index < 210; index += 1) {
      values[index * 3] = (random() - 0.5) * 20;
      values[index * 3 + 1] = random() * 13 - 3;
      values[index * 3 + 2] = (random() - 0.5) * 12;
    }
    return values;
  }, []);

  useFrame((state, delta) => {
    if (!points.current || reducedMotion) return;
    points.current.rotation.y += Math.min(delta, 0.05) * 0.018;
    points.current.position.y = Math.sin(state.clock.elapsedTime * 0.16) * 0.18;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={COLORS.goldLight}
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.72}
        depthWrite={false}
      />
    </points>
  );
}

function FloralFrame() {
  const leaves = useRef<THREE.InstancedMesh>(null);
  const blossoms = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (leaves.current) {
      for (let index = 0; index < 52; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        const step = Math.floor(index / 2) / 25;
        dummy.position.set(
          side * (3.62 + Math.sin(step * Math.PI) * 0.56),
          -1.65 + step * 7.65,
          0.66 + Math.sin(index) * 0.1,
        );
        dummy.rotation.set(0.2 * side, 0.4 * side, side * (0.5 + step));
        dummy.scale.set(0.65, 1.55, 0.42);
        dummy.updateMatrix();
        leaves.current.setMatrixAt(index, dummy.matrix);
      }
      leaves.current.instanceMatrix.needsUpdate = true;
    }

    if (blossoms.current) {
      for (let index = 0; index < 18; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        const step = Math.floor(index / 2) / 8;
        dummy.position.set(
          side * (3.72 + Math.sin(step * Math.PI) * 0.53),
          -1.5 + step * 7.25,
          0.82,
        );
        dummy.rotation.set(index * 0.3, index * 0.5, index * 0.2);
        const scale = 0.75 + (index % 3) * 0.15;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        blossoms.current.setMatrixAt(index, dummy.matrix);
      }
      blossoms.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      <instancedMesh ref={leaves} args={[undefined, undefined, 52]} castShadow>
        <sphereGeometry args={[0.17, 10, 8]} />
        <meshStandardMaterial color="#3f7660" roughness={0.55} metalness={0.08} />
      </instancedMesh>
      <instancedMesh ref={blossoms} args={[undefined, undefined, 18]} castShadow>
        <dodecahedronGeometry args={[0.14, 1]} />
        <meshStandardMaterial color={COLORS.ivory} roughness={0.52} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

function Architecture({
  doorProgress,
  reducedMotion,
}: {
  doorProgress: RefObject<number>;
  reducedMotion: boolean;
}) {
  const stoneTexture = useMemo(createStoneTexture, []);
  useEffect(() => () => stoneTexture.dispose(), [stoneTexture]);

  return (
    <group>
      <mesh position={[0, 2.1, -2.3]} receiveShadow>
        <boxGeometry args={[17, 11, 1]} />
        <meshStandardMaterial
          color={COLORS.emeraldDark}
          map={stoneTexture}
          roughness={0.72}
          metalness={0.12}
        />
      </mesh>

      <ArchFrame width={8.4} height={9.25} position={[0, -2.18, -0.65]} depth={0.65} />
      <ArchFrame
        width={9.25}
        height={9.9}
        position={[0, -2.2, -1.1]}
        color={COLORS.emerald}
        depth={0.5}
      />
      <ArchFrame width={7.55} height={8.6} position={[0, -2.08, 0.05]} depth={0.22} />

      {[-4.65, 4.65].map((x) => (
        <group key={x} position={[x, 1.35, -0.1]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.43, 0.52, 7.5, 20]} />
            <meshStandardMaterial color={COLORS.emerald} metalness={0.35} roughness={0.42} />
          </mesh>
          {[-3.77, 3.77].map((y) => (
            <mesh key={y} position={[0, y, 0]} castShadow>
              <cylinderGeometry args={[0.63, 0.63, 0.2, 20]} />
              <meshStandardMaterial color={COLORS.gold} metalness={0.75} roughness={0.28} />
            </mesh>
          ))}
          {[2.9, 3.25].map((y) => (
            <mesh key={y} position={[0, y, 0]} castShadow>
              <torusGeometry args={[0.47, 0.055, 10, 28]} />
              <meshStandardMaterial color={COLORS.gold} metalness={0.78} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}

      <DoorPanel side="left" progress={doorProgress} />
      <DoorPanel side="right" progress={doorProgress} />
      <FloralFrame />

      {[0, 1, 2].map((step) => (
        <mesh
          key={step}
          position={[0, -2.3 - step * 0.22, 1.05 + step * 0.55]}
          receiveShadow
        >
          <boxGeometry args={[8.8 + step * 1.1, 0.24, 2.2 + step * 0.8]} />
          <meshStandardMaterial
            color={COLORS.emeraldDark}
            map={stoneTexture}
            metalness={0.25}
            roughness={0.52}
          />
        </mesh>
      ))}

      <mesh position={[0, -2.78, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          color={COLORS.emeraldDark}
          map={stoneTexture}
          roughness={0.68}
          metalness={0.18}
        />
      </mesh>

      <Lantern position={[-5.5, 2.85, 1.3]} reducedMotion={reducedMotion} />
      <Lantern position={[5.5, 2.85, 1.3]} reducedMotion={reducedMotion} />
      <Lantern position={[-4.3, -0.45, 2.1]} reducedMotion={reducedMotion} />
      <Lantern position={[4.3, -0.45, 2.1]} reducedMotion={reducedMotion} />
    </group>
  );
}

function CameraRig({
  openingRef,
  reducedMotion,
}: {
  openingRef: RefObject<boolean>;
  reducedMotion: boolean;
}) {
  useFrame((state, delta) => {
    const opening = openingRef.current;
    const safeDelta = Math.min(delta, 0.05);
    const targetX = reducedMotion ? 0 : state.pointer.x * 0.42;
    const targetY = 2.65 + (reducedMotion ? 0 : state.pointer.y * 0.18);
    const portraitScale = Math.max(1, 1.12 / state.viewport.aspect);
    const targetZ = (opening ? 8.7 : 12) * portraitScale;
    if (reducedMotion) state.camera.position.z = targetZ;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 2, safeDelta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 2, safeDelta);
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      targetZ,
      opening ? 0.72 : 2,
      safeDelta,
    );
    state.camera.lookAt(0, 2.25, 0);
  });
  return null;
}

/**
 * Everything that is drawn. It takes no changing props, so tapping the
 * opening button never re-renders the scene; the doors and camera read refs.
 */
const SceneBody = memo(function SceneBody({
  doorProgress,
  openingRef,
  reducedMotion,
}: {
  doorProgress: RefObject<number>;
  openingRef: RefObject<boolean>;
  reducedMotion: boolean;
}) {
  return (
    <>
      <color attach="background" args={[COLORS.night]} />
      <fog attach="fog" args={[COLORS.night, 16, 44]} />
      <Environment resolution={128} environmentIntensity={0.65}>
        <Lightformer intensity={2.2} color={COLORS.goldLight} position={[0, 6, 5]} scale={[8, 4, 1]} />
        <Lightformer intensity={1.3} color={COLORS.emerald} position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer intensity={1.1} color={COLORS.ivory} position={[6, 3, 0]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      </Environment>
      <directionalLight
        position={[-5, 9, 7]}
        color={COLORS.goldLight}
        intensity={3.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.045}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={12}
        shadow-camera-bottom={-7}
        shadow-camera-far={35}
      />
      <spotLight position={[0, 7, 6]} color={COLORS.goldLight} intensity={45} angle={0.42} penumbra={0.8} distance={24} />
      <Crescent />
      <Architecture doorProgress={doorProgress} reducedMotion={reducedMotion} />
      <GoldenDust reducedMotion={reducedMotion} />
      <CameraRig openingRef={openingRef} reducedMotion={reducedMotion} />
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={1.4} intensity={1.4} halfRes />
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.52} />
        <Vignette darkness={0.48} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
});

function SceneContent({
  opening,
  reducedMotion,
  onReady,
  onDoorsOpen,
}: {
  opening: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  onDoorsOpen: () => void;
}) {
  const { gl, scene, camera, invalidate } = useThree();
  const frames = useRef(0);
  const openingRef = useRef(opening);
  const doorProgress = useRef(0);
  const reportedOpen = useRef(false);

  useEffect(() => {
    Object.assign(window, { __three: { gl, scene, camera, doorProgress } });
  }, [camera, gl, scene]);

  useEffect(() => {
    openingRef.current = opening;
    if (!opening) reportedOpen.current = false;
    // With motion reduced the scene only draws on request, so ask for a frame.
    invalidate();
  }, [invalidate, opening]);

  // The one stepper for the doors: a steady, timed swing towards open or closed.
  useFrame((_, delta) => {
    frames.current += 1;
    if (frames.current === 1) onReady();

    const target = openingRef.current ? 1 : 0;
    if (doorProgress.current !== target) {
      const step = Math.min(delta, MAX_DOOR_STEP) / DOOR_SWING_SECONDS;
      doorProgress.current = reducedMotion
        ? target
        : target > doorProgress.current
          ? Math.min(1, doorProgress.current + step)
          : Math.max(0, doorProgress.current - step);
    }
    if (target === 1 && doorProgress.current === 1 && !reportedOpen.current) {
      reportedOpen.current = true;
      onDoorsOpen();
    }
  });

  return (
    <SceneBody doorProgress={doorProgress} openingRef={openingRef} reducedMotion={reducedMotion} />
  );
}

export default function PalaceScene({
  opening,
  reducedMotion,
  onReady,
  onDoorsOpen,
}: {
  opening: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  onDoorsOpen: () => void;
}) {
  return (
    <Canvas
      shadows
      frameloop={reducedMotion ? "demand" : "always"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.65, 12], fov: 43, near: 0.5, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <SceneContent
        opening={opening}
        reducedMotion={reducedMotion}
        onReady={onReady}
        onDoorsOpen={onDoorsOpen}
      />
    </Canvas>
  );
}
