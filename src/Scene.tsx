import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import * as T from "three";
import { makeHeadphones, metals } from "./model";
type Props = {
  finish: number;
  mode: "engineering" | "materials" | "shop";
  progress: number;
};
function Product({ finish, mode, progress }: Props) {
  const model = useMemo(makeHeadphones, []),
    outer = useRef<T.Group>(null);
  const color = useMemo(() => new T.Color(metals[finish]), [finish]);
  const { viewport } = useThree();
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
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 8),
      exp = mode === "engineering" ? Math.sin(progress * Math.PI) : 0;
    const g = outer.current;
    g.rotation.y = T.MathUtils.lerp(
      g.rotation.y,
      (mode === "materials" ? 0.95 : 0.57) +
        progress * 0.48 +
        state.pointer.x * 0.12,
      k,
    );
    g.rotation.z = T.MathUtils.lerp(
      g.rotation.z,
      -0.13 + state.pointer.y * 0.035,
      k,
    );
    const narrow = state.size.width < 550;
    state.camera.position.z = T.MathUtils.lerp(
      state.camera.position.z,
      mode === "materials" ? (narrow ? 5.15 : 4.8) : 6.5,
      k,
    );
    state.camera.position.y = T.MathUtils.lerp(
      state.camera.position.y,
      mode === "materials" ? -0.42 : 0.12 + progress * 0.18,
      k,
    );
    state.camera.lookAt(0, mode === "materials" ? -0.4 : 0, 0);
    g.position.y = 0.035 * Math.sin(state.clock.elapsedTime * 1.1);
    const size = mode === "materials" ? 1.28 : 1;
    g.scale.setScalar(
      T.MathUtils.lerp(
        g.scale.x,
        Math.min(viewport.width / 4.25, viewport.height / 3.6) * size,
        k,
      ),
    );
    model.metal.color.lerp(color, k);
    for (const part of model.moving)
      part.obj.position.x = T.MathUtils.lerp(
        part.obj.position.x,
        part.side * part.offset * exp,
        k,
      );
  });
  return (
    <group ref={outer}>
      <primitive object={model.root} />
    </group>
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
