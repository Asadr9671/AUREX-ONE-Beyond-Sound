import { useEffect, useRef } from "react";

// Horizontal touch movement offsets the current story pose. Native vertical
// panning and pinch zoom remain available on the same canvas.
export function usePhoneOrbit(canvas: HTMLCanvasElement) {
  const orbit = useRef({ target: 0, angle: 0 });
  useEffect(() => {
    const phone = matchMedia(
      "(pointer:coarse) and (max-width:700px), (pointer:coarse) and (max-width:950px) and (max-height:570px)",
    );
    const pose = orbit.current;
    let finger = -1,
      originX = 0,
      originY = 0,
      startAngle = 0;
    const reset = () => {
      finger = -1;
      pose.target = 0;
    };
    const down = (e: PointerEvent) => {
      if (!phone.matches || e.pointerType !== "touch") return;
      if (!e.isPrimary) {
        reset();
        return;
      }
      finger = e.pointerId;
      originX = e.clientX;
      originY = e.clientY;
      startAngle = pose.angle;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== finger) return;
      const x = e.clientX - originX,
        y = e.clientY - originY;
      if (Math.abs(x) < 7 || Math.abs(x) < Math.abs(y)) return;
      pose.target = Math.max(
        -1.35,
        Math.min(1.35, startAngle + (x / canvas.clientWidth) * 3),
      );
      canvas.closest(".scene")?.setAttribute("data-explored", "");
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId === finger) reset();
    };
    if (canvas.closest(".phone-shot")) canvas.dataset.orbitReady = "true";
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    phone.addEventListener("change", reset);
    return () => {
      delete canvas.dataset.orbitReady;
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      phone.removeEventListener("change", reset);
    };
  }, [canvas]);
  return orbit;
}
