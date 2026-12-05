import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Viewer from "./Viewer";

const phone = matchMedia(
  "(max-width:700px) and (orientation:portrait), (pointer:coarse) and (max-width:950px) and (max-height:570px)",
);
const listen = (fn: () => void) => {
  phone.addEventListener("change", fn);
  return () => phone.removeEventListener("change", fn);
};
export function usePhoneLayout() {
  return useSyncExternalStore(listen, () => phone.matches);
}

// Each phone shot occupies ordinary document space. Only nearby shots allocate
// a renderer, including when two adjacent chapters share the viewport.
export function PhoneShot({ shot, finish }: { shot: number; finish: number }) {
  const host = useRef<HTMLDivElement>(null),
    pose = useRef(shot),
    [near, setNear] = useState(false);
  useEffect(() => {
    const el = host.current!;
    const update = () => {
      const box = el.getBoundingClientRect();
      const travel = Math.max(
        -1,
        Math.min(
          1,
          (innerHeight * 0.48 - box.top - box.height * 0.5) /
            ((innerHeight + box.height) * 0.5),
        ),
      );
      pose.current = Math.max(0, Math.min(7, shot + travel * 0.55));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        window.removeEventListener("scroll", update);
        if (entry.isIntersecting) {
          update();
          window.addEventListener("scroll", update, { passive: true });
        }
      },
      { rootMargin: "60px 0px" },
    );
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [shot]);
  return (
    <div className="phone-shot" ref={host} data-shot={shot}>
      {near && <Viewer finish={finish} storyTime={pose} />}
    </div>
  );
}
