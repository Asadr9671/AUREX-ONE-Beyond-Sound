import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./style.css";
import Viewer from "./Viewer";
import AudioLab from "./AudioLab";
import { Cart, loadBag } from "./Cart";
import { finishes, metals } from "./variants";
gsap.registerPlugin(ScrollTrigger);
function Mark() {
  return (
    <svg
      viewBox="0 0 32 28"
      width="29"
      height="25"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 26 14 2h5L6 26zm12-4 5-8 8 12h-6l-2-4zm7-16 3-5 10 17-3 5z" />
    </svg>
  );
}
function Brand() {
  return (
    <a className="brand" href="#overview" aria-label="Aurex home">
      <Mark />
      AUREX
    </a>
  );
}
function BagIcon() {
  return (
    <svg
      width="17"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      viewBox="0 0 20 22"
      aria-hidden="true"
    >
      <path d="M3 7h14l1 13H2zM7 8V5a3 3 0 0 1 6 0v3" />
    </svg>
  );
}
function Swatches({
  value,
  change,
}: {
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div className="swatches" role="group" aria-label="Headphone finish">
      {finishes.map((f, i) => (
        <button
          key={f}
          title={f}
          aria-label={f}
          aria-pressed={value === i}
          style={{ "--finish": metals[i] } as React.CSSProperties}
          onClick={() => change(i)}
        />
      ))}
    </div>
  );
}
function App() {
  const reduced = useReducedMotion(),
    [menu, setMenu] = useState(false),
    [bag, setBag] = useState(loadBag),
    [open, setOpen] = useState(false),
    [finish, finishSet] = useState(1),
    [progress, setProgress] = useState(0),
    [loaded, setLoaded] = useState(0),
    [live, setLive] = useState(false),
    [hours, setHours] = useState(60);
  const hero = useRef<HTMLElement>(null),
    story = useRef<HTMLElement>(null),
    energy = useRef<HTMLElement>(null),
    lenis = useRef<Lenis | null>(null),
    menuBtn = useRef<HTMLButtonElement>(null);
  const [nav, setNav] = useState("overview");
  useEffect(() => {
    try {
      localStorage.setItem("aurex-bag", JSON.stringify(bag));
    } catch {
      /* Private browsing. */
    }
  }, [bag]);
  useEffect(() => {
    let done = 0,
      alive = true;
    const mark = () => {
      if (alive) setLoaded(++done);
    };
    const img = new Image();
    img.src = "/images/hero.webp";
    void img.decode().then(mark, mark);
    void document.fonts.ready.then(mark, mark);
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    const scroll = reduced
      ? null
      : new Lenis({ anchors: true, duration: 0.85 });
    lenis.current = scroll;
    scroll?.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => scroll?.raf(time * 1000);
    gsap.ticker.add(tick);
    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: story.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => setProgress(s.progress),
      });
      if (!reduced) {
        gsap.utils
          .toArray<HTMLElement>(".reveal")
          .forEach((el) =>
            gsap.from(el, {
              y: 26,
              opacity: 0.15,
              duration: 0.8,
              scrollTrigger: { trigger: el, start: "top 94%" },
            }),
          );
        gsap.from(".life", {
          clipPath: "inset(7% 4%)",
          scrollTrigger: {
            trigger: ".life",
            start: "top 94%",
            end: "top 32%",
            scrub: true,
          },
        });
        gsap.fromTo(
          ".life img",
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1,
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: ".life",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        const stat = { n: 0 };
        gsap.to(stat, {
          n: 60,
          duration: 1.5,
          onUpdate: () => setHours(Math.round(stat.n)),
          scrollTrigger: { trigger: energy.current, start: "top 90%" },
        });
      }
    });
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setNav(e.target.id);
        }),
      { rootMargin: "-10% 0px -50% 0px" },
    );
    document
      .querySelectorAll("#overview,#engineering,#sound,#shop")
      .forEach((e) => obs.observe(e));
    return () => {
      context.revert();
      obs.disconnect();
      gsap.ticker.remove(tick);
      scroll?.destroy();
    };
  }, [reduced]);
  useEffect(() => {
    if (open || menu) lenis.current?.stop();
    else lenis.current?.start();
    document.body.classList.toggle("locked", open || menu);
    return () => document.body.classList.remove("locked");
  }, [open, menu]);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);
  const phase = progress < 0.23 ? 0 : progress < 0.72 ? 1 : 2;
  const storyTitles = [
    "Form follows feeling.",
    "Inside the sound.",
    "The finishing touch.",
  ];
  const storyCopy = [
    "A continuous arch, a soft seal and a balanced silhouette. Follow the curve from the crown to the ear.",
    "A titanium enclosure, suspended driver and contoured cushion align around a single acoustic axis.",
    "Brushed titanium catches the light. Supple leather and soft-touch padding trace every point of contact.",
  ];
  const links = [
    ["overview", "Overview"],
    ["engineering", "Engineering"],
    ["sound", "Sound"],
    ["shop", "Shop"],
  ];
  const setFinish = (i: number) => {
    finishSet(i);
    setLive(true);
  };
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {loaded < 2 && (
        <div className="loader" role="status">
          <Mark />
          <strong>AUREX</strong>
          <span>{loaded * 50}%</span>
        </div>
      )}
      <header>
        <Brand />
        <nav
          className={menu ? "active" : ""}
          id="navigation"
          aria-label="Main navigation"
        >
          {links.map(([id, label]) => (
            <a
              key={id}
              className={nav === id ? "current" : ""}
              href={"#" + id}
              onClick={() => {
                lenis.current?.start();
                setMenu(false);
              }}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="bag-link"
            aria-label={`Open bag, ${bag.reduce((a, b) => a + b, 0)} items`}
            onClick={() => {
              setMenu(false);
              setOpen(true);
            }}
          >
            <BagIcon /> Bag <span>{bag.reduce((a, b) => a + b, 0)}</span>
          </button>
          <button
            ref={menuBtn}
            className="menu-btn"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? "×" : "☰"}
          </button>
        </div>
      </header>
      <main id="main">
        <section
          ref={hero}
          id="overview"
          className={"hero " + (live ? "live" : "")}
          onPointerMove={(e) => {
            if (!reduced && e.pointerType === "mouse")
              hero.current?.style.setProperty(
                "--mx",
                (e.clientX / innerWidth - 0.5) * 6 + "px",
              );
          }}
        >
          <img
            className="hero-image"
            src="/images/hero.webp"
            alt="Floating AUREX ONE headphones with brushed titanium earcups and black leather cushions"
            fetchPriority="high"
          />
          {live && (
            <div className="hero-view">
              <Viewer finish={finish} mode="shop" />
            </div>
          )}
          <div className="hero-content">
            <div className="hero-kicker">
              <i /> AUREX ONE
            </div>
            <motion.h1
              initial={reduced ? false : { y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <motion.span
                className="headline-line"
                initial={reduced ? false : { y: 12 }}
                animate={{ y: 0 }}
              >
                BEYOND
              </motion.span>
              <motion.span
                className="headline-line"
                initial={reduced ? false : { y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: reduced ? 0 : 0.12, duration: 0.5 }}
              >
                SOUND<span>.</span>
              </motion.span>
            </motion.h1>
            <p>
              Precision wireless headphones.
              <br />
              Engineered for a deeper kind of listening.
            </p>
            <a
              className="pill hero-cta"
              onPointerMove={(e) => {
                if (!reduced && e.pointerType === "mouse") {
                  const r = e.currentTarget.getBoundingClientRect();
                  gsap.to(e.currentTarget, {
                    x: (e.clientX - r.left - r.width / 2) * 0.075,
                    y: (e.clientY - r.top - r.height / 2) * 0.12,
                    duration: 0.25,
                  });
                }
              }}
              onPointerLeave={(e) =>
                gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.25 })
              }
              href="#engineering"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="8" />
                <path d="m13 7-2 5-4 1 2-5z" />
              </svg>
              Explore AUREX ONE
            </a>
          </div>
          <div className="hero-foot">
            <a href="#engineering" className="scroll-cue">
              <i />
              Scroll to explore
            </a>
            <button
              className="view-toggle"
              onClick={() => setLive(!live)}
              aria-pressed={live}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                stroke="currentColor"
                fill="none"
                aria-hidden="true"
              >
                <path d="m10 1 8 4.5v9L10 19l-8-4.5v-9zm0 9 8-4.5M10 10 2 5.5m8 4.5v9" />
              </svg>
              {live ? "Studio view" : "View in 3D"}
            </button>
          </div>
        </section>
        <div className="feature-strip">
          {[
            ["60", "HR", "Battery life"],
            ["40", "MM", "Dynamic drivers"],
            ["360", "°", "Spatial audio"],
          ].map(([v, u, label]) => (
            <div key={label}>
              <b>
                {v}
                <small>{u}</small>
              </b>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <section ref={story} id="engineering" className="engineering">
          <div className="sticky">
            <div className="story-text">
              <p className="eyebrow">Product engineering</p>
              <h2>{storyTitles[phase]}</h2>
              <p>{storyCopy[phase]}</p>
              <div className="phase-list">
                {["Silhouette", "Exploded view", "Materials"].map(
                  (label, i) => (
                    <button
                      key={label}
                      aria-pressed={phase === i}
                      onClick={() => {
                        const s = story.current!;
                        const top =
                          s.offsetTop +
                          (s.offsetHeight - innerHeight) * [0.05, 0.5, 0.93][i];
                        if (lenis.current) lenis.current.scrollTo(top);
                        else scrollTo(0, top);
                      }}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="engineering-model">
              <Viewer
                finish={finish}
                mode={phase === 2 ? "materials" : "engineering"}
                progress={Math.min(1, Math.max(0, (progress - 0.16) / 0.57))}
              />
              <span className="annotation">
                {
                  [
                    "Padded crown",
                    "Dynamic driver · 40 mm",
                    "Brushed titanium",
                  ][phase]
                }
              </span>
            </div>
          </div>
        </section>
        <AudioLab />
        <section className="energy section" ref={energy}>
          <div className="reveal">
            <p className="eyebrow">Battery performance</p>
            <h2>Stay immersed.</h2>
            <p>Up to sixty hours of listening on a single charge.</p>
            <small>Concept specification</small>
          </div>
          <div className="energy-meter">
            <strong>
              {hours}
              <small>hr</small>
            </strong>
            <div
              className="charge"
              style={{ "--charge": hours / 60 } as React.CSSProperties}
            />
          </div>
        </section>
        <section className="life">
          <img
            src="/images/lifestyle.webp"
            alt="Listener wearing titanium headphones in a sculptural concrete passage"
            loading="lazy"
          />
          <div className="reveal">
            <p className="eyebrow">AUREX in motion</p>
            <h2>
              Find your
              <br />
              own space.
            </h2>
          </div>
        </section>
        <section id="shop" className="shop section">
          <Viewer mode="shop" finish={finish} />
          <div>
            <p className="eyebrow">Wireless over-ear headphones</p>
            <h2>AUREX ONE</h2>
            <p className="price">
              $399 <small>Concept price</small>
            </p>
            <p className="finish-label">
              Finish <strong>{finishes[finish]}</strong>
            </p>
            <Swatches value={finish} change={setFinish} />
            <button
              className="pill"
              disabled={bag[finish] >= 99}
              onClick={() => {
                setBag(bag.map((v, i) => (i === finish ? v + 1 : v)));
                setOpen(true);
              }}
            >
              <BagIcon />
              Add to bag
            </button>
            <details>
              <summary>Concept specifications</summary>
              <dl>
                {[
                  ["Driver", "40 mm dynamic"],
                  ["Battery life", "Up to 60 hours"],
                  ["Charging", "USB-C"],
                  ["Enclosure", "Brushed titanium"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <span>AUREX ONE · Concept product</span>
        <a href="#overview">Back to top ↑</a>
      </footer>
      <Cart
        bag={bag}
        setBag={setBag}
        open={open}
        close={() => setOpen(false)}
      />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
