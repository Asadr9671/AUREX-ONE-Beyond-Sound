import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
  useTexture,
} from "@react-three/drei";
import * as T from "three";
import { makeHeadphones, metals } from "./model";
import { usePhoneOrbit } from "./usePhoneOrbit";
type Props = {
  finish: number;
  storyTime: { current: number };
};
// yaw, pitch, roll, framing scale, horizontal/vertical offset, separation, sound field
const shots = [
  [0.72, 0.06, -0.2, 1.05, 0, 0, 0, 0],
  [-0.4, 0.12, 0.12, 0.96, -0.08, 0.03, 0, 0],
  [0.26, -0.18, -0.08, 0.89, 0, 0.04, 1, 0],
  [1.16, 0.19, -0.27, 1.65, -0.18, 0.49, 0, 0],
  [2.46, -0.08, 0.16, 0.94, 0.05, 0.06, 0, 1],
  [3.89, 0.25, -0.18, 1.16, -0.06, 0.12, 0, 0],
  [5.02, -0.14, 0.18, 0.87, 0.02, 0.02, 0, 0],
  [6.96, 0.06, -0.13, 1.04, 0, 0, 0, 0],
];
function Product({ finish, storyTime }: Props) {
  const rings = useRef<T.Group>(null);
  const rim = useRef<T.DirectionalLight>(null);
  const grain = useTexture("/images/titanium-grain.png");
  const model = useMemo(makeHeadphones, []),
    outer = useRef<T.Group>(null);
  const color = useMemo(() => new T.Color(metals[finish]), [finish]);
  const { viewport, gl } = useThree();
  const orbit = usePhoneOrbit(gl.domElement);
  const shot = useMemo(
    () => gl.domElement.closest<HTMLElement>(".phone-shot")?.dataset.shot,
    [gl],
  );
  useEffect(() => {
    grain.wrapS = grain.wrapT = T.RepeatWrapping;
    grain.repeat.set(2, 3);
    grain.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 4);
    grain.needsUpdate = true;
    model.metal.roughness = 0.42;
    model.metal.roughnessMap = grain;
    model.metal.bumpMap = grain;
    model.metal.bumpScale = 0.0024;
    model.metal.needsUpdate = true;
  }, [model, grain, gl]);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const track = (event: PointerEvent) => {
      if (event.pointerType === "mouse")
        pointer.current = {
          x: event.clientX / innerWidth - 0.5,
          y: event.clientY / innerHeight - 0.5,
        };
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);
  const crown = useMemo(() => model.root.getObjectByName("Crown"), [model]);
  const lining = useMemo(
    () => model.root.getObjectByName("Headband padding"),
    [model],
  );
  useEffect(
    () => () => {
      const mats = new Set<T.Material>();
      model.root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
            mats.add(m),
          );
        }
      });
      mats.forEach((m) => m.dispose());
    },
    [model],
  );
  useFrame((state, dt) => {
    if (!outer.current) return;
    const t = storyTime.current,
      i = Math.min(shots.length - 2, Math.floor(t)),
      f = t - i;
    const smooth = f * f * (3 - 2 * f);
    const mix = (column: number) =>
      T.MathUtils.lerp(shots[i][column], shots[i + 1][column], smooth);
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 12),
      exp = mix(6),
      g = outer.current;
    const compact = state.size.width < 680;
    const fit = Math.min(
      viewport.width / (3.45 + exp * 0.55),
      viewport.height / 3.58,
    );
    const portrait =
      state.size.width >= state.size.height &&
      matchMedia("(max-width:700px) and (orientation:portrait)").matches;
    const sweep = shot === undefined ? 0 : t - Number(shot);
    const scale = fit * (portrait ? Math.min(mix(3), 1.02) * 0.91 : mix(3));
    orbit.current.angle = T.MathUtils.damp(
      orbit.current.angle,
      orbit.current.target,
      orbit.current.target === 0 ? 5 : 17,
      Math.min(dt, 0.1),
    );
    g.rotation.set(
      mix(1) + pointer.current.y * 0.045,
      mix(0) + pointer.current.x * 0.08 + orbit.current.angle + sweep * 0.68,
      mix(2),
    );
    g.position.set(
      (mix(4) + sweep * 0.18) * fit,
      mix(5) * (portrait ? 0.22 : 1) * fit +
        Math.sin(state.clock.elapsedTime) * 0.022,
      0,
    );
    g.scale.setScalar(scale);
    state.camera.position.set(
      0,
      0.12 * (1 - exp),
      6.5 + (compact ? 0.2 : 0) - mix(5) * 0.8,
    );
    state.camera.lookAt(0, 0, 0);
    if (rim.current) {
      rim.current.position.set(
        3.6 * Math.cos(t * 1.18),
        1.4 + Math.sin(t * 0.8),
        2.8 * Math.sin(t * 1.18) + 0.8,
      );
      rim.current.intensity = 2.3 + mix(7) * 1.7;
    }
    if (crown) crown.position.y = exp * 0.27;
    if (lining) lining.position.y = exp * 0.14;
    if (rings.current) {
      const strength = mix(7);
      rings.current.visible = strength > 0.008;
      rings.current.rotation.y = 0.24 * Math.sin(t);
      rings.current.scale.setScalar(fit);
      rings.current.children.forEach((o, n) => {
        const wave = (state.clock.elapsedTime * 0.24 + n / 5) % 1;
        o.scale.setScalar(0.8 + wave * 0.88);
        (o as T.Mesh<T.TorusGeometry, T.MeshBasicMaterial>).material.opacity =
          strength * (1 - wave) * 0.44;
      });
    }
    model.metal.color.lerp(color, k);
    // Separate the enclosure first, then expose the coil and inner pad.
    // Both directions evaluate the same pose at the same scroll position.
    for (const part of model.moving) {
      const delay = part.offset < 0 ? 0.17 : part.offset < 0.2 ? 0.08 : 0;
      const separation = T.MathUtils.smoothstep(exp, delay, 1);
      part.obj.position.x = part.side * part.offset * separation;
      part.obj.rotation.z =
        part.side * separation * (part.offset < 0 ? 0.12 : -0.07);
    }
  });
  return (
    <>
      <directionalLight
        ref={rim}
        color="#b8e7f1"
        intensity={2.3}
        position={[3.6, 1.4, 0.8]}
      />
      <group ref={outer}>
        <primitive object={model.root} />
      </group>
      <group ref={rings} rotation={[0.95, 0, -0.18]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[1.25, 0.004, 5, 96]} />
            <meshBasicMaterial color="#61e3f4" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}
export default function Scene(props: Props) {
  const host = useRef<HTMLDivElement>(null),
    [visible, setVisible] = useState(true);
  const [quality, setQuality] = useState(
    Math.min(
      devicePixelRatio,
      matchMedia("(max-width:700px)").matches ? 1.25 : 1.6,
    ),
  );
  useEffect(() => {
    if (!host.current) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    obs.observe(host.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={host}
      className="scene"
      role="img"
      aria-label={`Interactive AUREX ONE headphone model in ${["black", "silver", "gold"][props.finish]}`}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={quality}
        camera={{ position: [0, 0.1, 6.5], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <PerformanceMonitor onDecline={() => setQuality(1)} />
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 5, 6]} intensity={3} />
        <Suspense fallback={null}>
          <Environment resolution={128}>
            <color attach="background" args={["#383839"]} />
            <Lightformer
              position={[0, 4, 1]}
              intensity={5}
              scale={[8, 2, 1]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              position={[-4, 1, 1]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[2, 7, 1]}
              intensity={4}
            />
            <Lightformer
              position={[3, 0, 2]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[2, 6, 1]}
              intensity={3}
            />
          </Environment>
          <Product {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
