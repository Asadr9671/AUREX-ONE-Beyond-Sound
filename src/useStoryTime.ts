import { useLayoutEffect, useRef, useState } from "react";

// Each stop corresponds to a composed shot. Measure again after rotation,
// font loading or expanding the shop specifications.
export function useStoryTime(phone: boolean) {
  const time = useRef(0);
  const [phase, setPhase] = useState(0),
    [hours, setHours] = useState(60);
  useLayoutEffect(() => {
    const main = document.querySelector("main")!,
      engineering = document.querySelector<HTMLElement>("#engineering")!;
    const sections = ["#sound", ".energy", ".life", "#shop"].map(
      (s) => main.querySelector<HTMLElement>(s)!,
    );
    let stops: number[] = [];
    let boundaries: number[] = [];
    const stage = main.querySelector<HTMLElement>(".product-stage")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const y = window.scrollY;
      // Exchange columns while the outgoing copy scrolls off and the next
      // chapter enters. Use measured boundaries for forward and reverse scroll.
      let right = 1;
      for (const [index, top] of boundaries.entries()) {
        const blend = Math.max(
          0,
          Math.min(1, (y + innerHeight * 0.75 - top) / (innerHeight * 0.5)),
        );
        if (blend === 0) break;
        const ease = motion.matches
          ? Number(blend >= 0.5)
          : blend * blend * (3 - 2 * blend);
        right = index % 2 === 0 ? 1 - ease : ease;
      }
      stage?.style.setProperty("--stage-offset", right * 100 + "%");
      let i = 0;
      while (i < stops.length - 2 && y > stops[i + 1]) i++;
      time.current =
        i +
        Math.max(
          0,
          Math.min(1, (y - stops[i]) / Math.max(1, stops[i + 1] - stops[i])),
        );
      setPhase(Math.max(0, Math.min(2, Math.round(time.current) - 1)));
      setHours(
        motion.matches
          ? 60
          : Math.round(
              60 * Math.min(1, Math.max(0, (time.current - 4.52) / 0.48)),
            ),
      );
    };
    const measure = () => {
      const top = (el: HTMLElement) =>
        el.getBoundingClientRect().top + window.scrollY;
      const start = top(engineering),
        travel = Math.max(1, engineering.offsetHeight - innerHeight);
      boundaries = [start, ...sections.map(top)];
      stops = [
        0,
        start,
        start + travel * 0.46,
        start + travel * 0.89,
        ...sections.map(
          (s) => top(s) + Math.max(0, (s.offsetHeight - innerHeight) * 0.45),
        ),
      ];
      if (phone) {
        const anchor = (el: HTMLElement) =>
          top(el) + el.offsetHeight * 0.5 - innerHeight * 0.48;
        stops = [
          0,
          ...Array.from(main.querySelectorAll<HTMLElement>(".phone-shot"))
            .filter(
              (el) =>
                Number(el.dataset.shot) > 0 && Number(el.dataset.shot) < 7,
            )
            .map(anchor),
          anchor(sections[2]),
          anchor(sections[3]),
        ];
      }
      update();
    };
    const ro = new ResizeObserver(measure);
    [main, engineering, ...sections].forEach((e) => ro.observe(e));
    measure();
    motion.addEventListener("change", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      motion.removeEventListener("change", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [phone]);
  return { time, phase, hours };
}
