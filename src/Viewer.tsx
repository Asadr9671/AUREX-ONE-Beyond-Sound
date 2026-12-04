import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
const Scene = lazy(() => import("./Scene"));
class Guard extends Component<
  { children: ReactNode; fallback: ReactNode },
  { broken: boolean }
> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}
export default function Viewer({
  finish,
  mode,
  progress = 0,
}: {
  finish: number;
  mode: "engineering" | "materials" | "shop";
  progress?: number;
}) {
  const host = useRef<HTMLDivElement>(null),
    [ready, setReady] = useState(false);
  useEffect(() => {
    if (!host.current) return;
    const mq = matchMedia("(prefers-reduced-motion:reduce)");
    let visible = false;
    const check = () => {
      if (!visible || mq.matches) {
        setReady(false);
        return;
      }
      try {
        const c = document.createElement("canvas"),
          gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        setReady(!!gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        setReady(false);
      }
    };
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          visible = true;
          check();
          obs.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    obs.observe(host.current);
    mq.addEventListener("change", check);
    return () => {
      obs.disconnect();
      mq.removeEventListener("change", check);
    };
  }, []);
  const poster = (
    <img
      className={"model-poster finish-" + finish}
      src="/images/product.webp"
      loading="lazy"
      alt={`AUREX ONE in ${["Obsidian Black", "Titanium Silver", "Champagne Gold"][finish]}`}
    />
  );
  return (
    <div className="viewer" ref={host}>
      <Guard fallback={poster}>
        {ready ? (
          <Suspense fallback={poster}>
            <Scene finish={finish} mode={mode} progress={progress} />
          </Suspense>
        ) : (
          poster
        )}
      </Guard>
    </div>
  );
}
