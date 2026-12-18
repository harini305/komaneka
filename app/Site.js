"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { RESORTS, HERO, KITCHENS, SPAS, CELEBRATIONS, REVIEWS } from "./data";

const NAV = [["resorts", "Resorts"], ["gallery", "Gallery"], ["dining", "Dining & spa"], ["celebrations", "Celebrations"], ["stay", "Stay"]];

/* headings: words that never break, each made of letters that reveal one by one */
function splitWords(text) {
  return text.split(" ").map((w, i) => (
    <span className="w" key={i} aria-hidden="true">{w.split("").map((c, j) => <span className="ch" key={j}>{c}</span>)}</span>
  ));
}
function Heading({ as: Tag = "h2", text, className = "" }) {
  return <Tag className={`split ${className}`} aria-label={text}>{splitWords(text)}</Tag>;
}
/* static paragraphs: words that rise in sequence */
function Words({ text, className = "" }) {
  return <p className={`pwords ${className}`}>{text.split(" ").map((w, i) => <span className="pw" key={i}>{w} </span>)}</p>;
}

export default function Site() {
  const lenisRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [slide, setSlide] = useState(0);
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState("kitchens");
  const [pick, setPick] = useState(0);
  const [filter, setFilter] = useState("All");
  const [film, setFilm] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [form, setForm] = useState({ resort: RESORTS[0].full, topic: "Stay", adults: "2", children: "0" });
  const [sent, setSent] = useState(false);
  const heroRef = useRef(null);
  const cardRef = useRef(null);
  const wallRef = useRef(null);
  const tabImgRef = useRef(null);
  const railRef = useRef(null);
  const activeRef = useRef(0);

  const go = useCallback((id) => {
    setMenu(false);
    const el = document.getElementById(id);
    if (!el) return;
    const off = id === "top" || id === "stay" ? 0 : -document.querySelector(".hdr").offsetHeight;
    // the section's resting position: ignore any scroll-driven transform it has at the moment of the click
    const ty = new DOMMatrix(getComputedStyle(el).transform === "none" ? undefined : getComputedStyle(el).transform).m42;
    const y = id === "top" ? 0 : Math.round(el.getBoundingClientRect().top + window.scrollY - ty + off);
    if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  const book = (resortFull, topic = "Stay") => {
    setForm((f) => ({ ...f, resort: resortFull || f.resort, topic }));
    go("stay");
  };

  /* Lenis + scroll flow (see docs/site-build-plan.md 5g) */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const root = document.documentElement;
    root.classList.add("js");
    let lenis, tick;
    if (!reduce && fine) {
      lenis = new Lenis({ lerp: 0.1 });
      lenisRef.current = lenis; window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    // header state lives on <html>, driven by scroll position (ledger lesson)
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const stay = document.getElementById("stay");
      root.classList.toggle("at-end", stay && y >= stay.offsetTop - 2 && window.innerWidth >= 900);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const mm = gsap.matchMedia();
    const DESK = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
    const hdr = () => document.querySelector(".hdr").offsetHeight;

    /* PINS FIRST, in page order, so every later trigger is measured with their spacing */
    mm.add(DESK, () => {
      // Pin 1 — Resorts: the held scene turns the canvas through five homes
      const st = ScrollTrigger.create({
        trigger: ".collection", start: () => `top ${hdr()}px`, end: "+=250%", pin: true, anticipatePin: 1,
        onUpdate: (self) => {
          const i = Math.min(4, Math.floor(self.progress * 5));
          if (i !== activeRef.current) { activeRef.current = i; setActive(i); }
          document.querySelector(".plinth-track").style.setProperty("--p", self.progress);
          const local = (self.progress * 5) % 1;
          gsap.set(".canvas img", { scale: 1.08 - local * 0.08 });
        },
      });
      // Pin 2 — Celebrations: a walk past the five gatherings, scrolled sideways
      const track = document.querySelector(".fcards");
      const dist = () => Math.max(0, track.scrollWidth - document.querySelector(".cel-inner").clientWidth);
      const walk = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".celebrations", start: () => `top ${hdr()}px`, end: () => `+=${dist() * 1.15}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      });
      const cards = gsap.utils.toArray(".fcard").map((c, i) => gsap.fromTo(c,
        { rotateY: -28, rotateZ: i % 2 ? 2 : -2, scale: 0.86, opacity: 0.55, transformOrigin: "0% 50%" },
        { rotateY: 0, rotateZ: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: c, containerAnimation: walk, start: "left 100%", end: "left 72%", scrub: true } }));
      return () => { st.kill(); walk.scrollTrigger?.kill(); walk.kill(); cards.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); };
    });

    const ctx = gsap.context(() => {
      /* park(): a scrubbed move that arrives at its rest state exactly when the section lands under the header,
         and only starts leaving after that — so a nav click always shows the section fully composed */
      const park = (targets, trigger, from, rest, to) => {
        gsap.fromTo(targets, from, { ...rest, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: () => `top ${hdr()}px`, scrub: true } });
        if (to) gsap.fromTo(targets, rest, { ...to, ease: "none", immediateRender: false, scrollTrigger: { trigger, start: () => `top ${hdr()}px`, end: "bottom top", scrub: true } });
      };
      if (reduce) { gsap.set(".rv, .ch, .pw", { opacity: 1, y: 0, yPercent: 0, rotate: 0 }); return; }

      /* TEXT — character reveals for headings, word reveals for paragraphs (timed, never scrubbed) */
      gsap.utils.toArray(".split:not(.hero-h1)").forEach((h, k) => {
        const style = k % 3; // vary the entrance: rise, tilt, settle
        gsap.fromTo(h.querySelectorAll(".ch"),
          style === 0 ? { yPercent: 115 } : style === 1 ? { yPercent: 100, rotate: 14, transformOrigin: "0% 100%" } : { yPercent: -110 },
          { yPercent: 0, rotate: 0, duration: 0.85, ease: "power3.out", stagger: { each: 0.022 }, scrollTrigger: { trigger: h, start: "top 88%" } });
      });
      gsap.fromTo(".hero-h1 .ch", { yPercent: 120, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 1, ease: "power4.out", stagger: 0.03, delay: 0.25 });
      gsap.fromTo(".hero-p .pw, .hero-cta", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.02, delay: 0.8, ease: "power2.out" });
      gsap.utils.toArray(".pwords:not(.hero-p)").forEach((p) => {
        gsap.fromTo(p.querySelectorAll(".pw"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.018, scrollTrigger: { trigger: p, start: "top 90%" } });
      });
      gsap.utils.toArray(".rv").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } });
      });
      // gallery paragraph: lines brighten in as a block of light moves down (mask, scrubbed — not word by word)
      gsap.fromTo(".gal-p", { "--m": "0%" }, { "--m": "100%", ease: "none", scrollTrigger: { trigger: ".gallery", start: "top 70%", end: () => `top ${hdr()}px`, scrub: true } });

      /* 1 HERO — exit: foreground copy leaves fast, the photo closes into a kori doorway (hand over) */
      const hs = { p: 0 };
      const drawHero = () => {
        const p = hs.p, t = p * 16, side = p * 30, b = p * 4;
        document.querySelector(".hero-stage").style.clipPath = p < 0.001 ? "none" : `inset(${t}% ${side}% ${b}% ${side}% round 50% 50% 4px 4px / ${p * 34}% ${p * 34}% 4px 4px)`;
      };
      gsap.to(hs, { p: 1, ease: "none", onUpdate: drawHero, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.4 } });
      gsap.to(".slide img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-copy", { yPercent: -90, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "55% top", scrub: true } });
      gsap.to(".hero-dots", { y: -120, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "40% top", scrub: true } });

      /* 2 RESORTS — enters out of the doorway: canvas tilts up, emblems climb at different speeds, an arch drifts behind */
      gsap.fromTo(".canvas-wrap", { y: 180, rotateX: 16, scale: 0.88, opacity: 0.4 }, { y: 0, rotateX: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ".collection", start: "top bottom", end: () => `top ${hdr()}px`, scrub: 0.4 } });
      gsap.fromTo(".plinth", { y: (i) => 70 + i * 34, opacity: 0 }, { y: 0, opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: ".collection", start: "top 85%", end: () => `top ${hdr()}px`, scrub: 0.4 } });
      park(".col-arch", ".collection", { yPercent: 30, scale: 0.8 }, { yPercent: 0, scale: 1 });

      /* 3 GALLERY — rises over Resorts behind a doorway-shaped top edge; the photos rise as carved shutters */
      gsap.fromTo(".gallery", { clipPath: "inset(8% 10% 0% 10% round 46vw 46vw 0px 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0px 0px)", ease: "none", scrollTrigger: { trigger: ".gallery", start: "top bottom", end: () => `top ${hdr()}px`, scrub: 0.4 } });
      gsap.to(".col-inner", { scale: 0.92, opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".gallery", start: "top bottom", end: () => `top ${hdr()}px`, scrub: true } });
      gsap.utils.toArray(".wall .cell").forEach((cell, i) => {
        gsap.fromTo(cell, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: ".gallery", start: `top ${85 - i * 10}%`, end: () => `top ${hdr() + 2}px`, scrub: 0.3 } });
        park(cell.querySelector("img"), ".gallery", { yPercent: i % 2 ? 10 : -10, scale: 1.25 }, { yPercent: 0, scale: 1.0 }, { yPercent: i % 2 ? -6 : 6, scale: 1.12 });
      });
      park(".gal-copy", ".gallery", { y: 120 }, { y: 0 }, { y: -70 });
      gsap.to(".wall", { rotate: -2, scale: 0.9, opacity: 0.4, ease: "none", scrollTrigger: { trigger: ".gallery", start: () => `bottom ${window.innerHeight - 1}px`, end: "bottom top", scrub: true } });

      /* 4 DINING — the photo is unmasked from the right and zooms out; rows slide in; the section sinks under Celebrations */
      gsap.fromTo(".dine-media", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: ".dining", start: "top 90%", end: "top 25%", scrub: 0.5 } });
      gsap.fromTo(".dine-media img", { scale: 1.35, xPercent: -8 }, { scale: 1, xPercent: 0, ease: "none", scrollTrigger: { trigger: ".dining", start: "top bottom", end: "top 20%", scrub: 0.4 } });
      gsap.fromTo(".venue", { x: 80, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.1, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: ".venues", start: "top 88%" } });
      gsap.fromTo(".tabs, .v-text, .v-fact", { y: 26, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: ".dine-copy", start: "top 70%" } });
      gsap.fromTo(".amen li", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.06, duration: 0.5, ease: "back.out(2)", scrollTrigger: { trigger: ".amen", start: "top 95%" } });
      gsap.to(".dining-inner", { scale: 0.93, opacity: 0.45, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".celebrations", start: "top bottom", end: () => `top ${hdr()}px`, scrub: true } });

      /* 5 CELEBRATIONS — rises over Dining; on phones the cards rise in */
      gsap.fromTo(".celebrations", { yPercent: 6 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".celebrations", start: "top bottom", end: () => `top ${hdr()}px`, scrub: true } });
      if (!window.matchMedia("(min-width: 900px)").matches) {
        gsap.utils.toArray(".fcard").forEach((c) => gsap.fromTo(c, { y: 80, opacity: 0, rotate: -3 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 92%" } }));
      }

      /* 6 VOICES — slides over Celebrations; arches unmask upward and swing level; reviews arrive and leave as cards */
      park(".voi-main", ".voices", { y: 140 }, { y: 0 });
      gsap.to(".cel-inner", { yPercent: -8, opacity: 0.4, scale: 0.96, ease: "none", scrollTrigger: { trigger: ".voices", start: "top bottom", end: "top top", scrub: true } });
      // one tween per photo (a stagger inside a scrub leaves the last photo unfinished at the landing point)
      gsap.utils.toArray(".voi-side img").forEach((im, i) => gsap.fromTo(im,
        { clipPath: "inset(100% 0% 0% 0% round 999px 999px 6px 6px)", rotate: i ? 6 : -6 },
        { clipPath: "inset(0% 0% 0% 0% round 999px 999px 6px 6px)", rotate: 0, ease: "none", scrollTrigger: { trigger: ".voices", start: `top ${85 - i * 12}%`, end: () => `top ${hdr()}px`, scrub: true } }));
      park(".voi-side", ".voices", { y: 90 }, { y: 0 });
      park(".voi-arch", ".voices", { yPercent: 35, rotate: -6 }, { yPercent: 0, rotate: 0 }, { yPercent: -15, rotate: 3 });
      gsap.fromTo(".review", { x: 140, rotateY: -35, opacity: 0 }, { x: 0, rotateY: 0, opacity: 1, stagger: 0.08, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".rail", start: "top 90%" } });
      gsap.to(".voi-main", { y: -50, opacity: 0.3, ease: "none", scrollTrigger: { trigger: ".voices", start: () => `bottom ${window.innerHeight - 1}px`, end: "bottom top", scrub: true } });
      gsap.to(".voi-side", { y: -90, ease: "none", scrollTrigger: { trigger: ".voices", start: () => `bottom ${window.innerHeight - 1}px`, end: "bottom top", scrub: true } });

      /* 7 STAY — calm: the photo opens once from a narrow doorway, the fields settle */
      gsap.fromTo(".stay-mask", { clipPath: "inset(30% 34% 0% 34% round 400px 400px 6px 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 400px 400px 6px 6px)", duration: 1.4, ease: "power3.inOut", scrollTrigger: { trigger: ".stay", start: "top 60%" } });
      gsap.fromTo(".stay-img", { scale: 1.2 }, { scale: 1, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: ".stay", start: "top 60%" } });
      gsap.fromTo(".field", { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: ".stay", start: "top 70%" } });
    });

    window.__motionReady = true;
    const fs = setTimeout(() => { if (!window.__motionReady) root.classList.add("failsafe"); }, 4000);
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(document.body);

    return () => { clearTimeout(fs); ro.disconnect(); ctx.revert(); mm.revert(); if (tick) gsap.ticker.remove(tick); lenis?.destroy(); delete window.__lenis; window.removeEventListener("scroll", onScroll); };
  }, []);

  /* Hero: "Through the kori" doorway-arch transition */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = heroRef.current.querySelectorAll(".slide");
    let i = 0, timer;
    gsap.set(layers, { zIndex: 0, clipPath: "none", opacity: 0 });
    gsap.set(layers[0], { zIndex: 2, opacity: 1 });
    gsap.fromTo(layers[0].querySelector("img"), { scale: 1.03 }, { scale: 1, duration: 7, ease: "none" });
    const next = () => {
      const prev = layers[i];
      i = (i + 1) % layers.length;
      setSlide(i);
      const el = layers[i], [ox, oy] = HERO[i].o;
      gsap.set(layers, { zIndex: 0 });
      gsap.set(prev, { zIndex: 1 });
      if (reduce) {
        gsap.set(el, { zIndex: 2 });
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      } else {
        const s = { p: 0 };
        gsap.set(el, { zIndex: 2, opacity: 1 });
        const draw = () => {
          const p = s.p;
          const w = p * 95, h = p * 190;
          const t = oy - h * 0.62, b = 100 - oy - h * 0.38, l = ox - w, r = 100 - ox - w;
          el.style.clipPath = `inset(${t}% ${r}% ${b}% ${l}% round 50% 50% 0 0 / 34% 34% 0 0)`;
        };
        draw();
        gsap.to(s, { p: 1, duration: 1.4, ease: "power3.inOut", onUpdate: draw, onComplete: () => { el.style.clipPath = "none"; } });
        gsap.fromTo(el.querySelector("img"), { scale: 1.03 }, { scale: 1, duration: 7.5, ease: "power1.out" });
      }
      timer = setTimeout(next, 6000);
    };
    timer = setTimeout(next, 5200);
    return () => clearTimeout(timer);
  }, []);

  /* Collection: canvas turn when the active resort changes */
  const firstTurn = useRef(true);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (firstTurn.current) { firstTurn.current = false; return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShown(active); return; }
    const tl = gsap.timeline();
    tl.to(cardRef.current, { rotateY: -90, duration: 0.32, ease: "power2.in", onComplete: () => setShown(active) })
      .fromTo(cardRef.current, { rotateY: 90 }, { rotateY: 0, duration: 0.5, ease: "power3.out" });
    return () => tl.kill();
  }, [active]);

  const choose = (i) => {
    const pinned = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)").matches;
    if (pinned) {
      const st = ScrollTrigger.getAll().find((s) => s.trigger?.classList?.contains("collection"));
      if (st) {
        const y = st.start + (st.end - st.start) * ((i + 0.5) / 5);
        lenisRef.current ? lenisRef.current.scrollTo(y, { duration: 1 }) : window.scrollTo({ top: y, behavior: "smooth" });
        return;
      }
    }
    activeRef.current = i; setActive(i);
  };

  /* Gallery flashlight */
  useEffect(() => {
    const wall = wallRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { wall.classList.add("lit"); return; }
    let idle = true, raf, t0 = performance.now(), visible = false;
    const set = (x, y) => { wall.style.setProperty("--x", x + "px"); wall.style.setProperty("--y", y + "px"); };
    const tour = (now) => {
      if (idle && visible) {
        const r = wall.getBoundingClientRect(), t = (now - t0) / 1000;
        set(r.width * (0.5 + 0.36 * Math.sin(t * 0.55)), r.height * (0.5 + 0.3 * Math.sin(t * 0.9 + 1)));
      }
      raf = requestAnimationFrame(tour);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(wall);
    raf = requestAnimationFrame(tour);
    let back;
    const move = (e) => {
      idle = false; clearTimeout(back);
      const r = wall.getBoundingClientRect();
      set(e.clientX - r.left, e.clientY - r.top);
      back = setTimeout(() => { idle = true; t0 = performance.now(); }, 2500);
    };
    wall.addEventListener("pointermove", move);
    wall.addEventListener("pointerdown", move);
    return () => { cancelAnimationFrame(raf); io.disconnect(); wall.removeEventListener("pointermove", move); wall.removeEventListener("pointerdown", move); };
  }, []);

  /* Dining tab photo change */
  const items = tab === "kitchens" ? KITCHENS : SPAS;
  const cur = items[Math.min(pick, items.length - 1)];
  useEffect(() => {
    const el = tabImgRef.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(el, { clipPath: "inset(100% 0 0 0)", scale: 1.1 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 0.9, ease: "power3.out" });
  }, [tab, pick]);

  /* Reviews carousel drag */
  useEffect(() => {
    const rail = railRef.current; let down = false, sx = 0, sl = 0, moved = false;
    const d = (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add("drag"); };
    const m = (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; rail.scrollLeft = sl - dx; };
    const u = () => { down = false; rail.classList.remove("drag"); };
    rail.addEventListener("pointerdown", d); window.addEventListener("pointermove", m); window.addEventListener("pointerup", u);
    return () => { rail.removeEventListener("pointerdown", d); window.removeEventListener("pointermove", m); window.removeEventListener("pointerup", u); };
  }, []);
  const reviews = filter === "All" ? REVIEWS : REVIEWS.filter((r) => r.r === filter);
  const [railPos, setRailPos] = useState("");
  const updateRail = useCallback(() => {
    const rail = railRef.current; if (!rail || !rail.children.length) return;
    const w = rail.children[0].offsetWidth + 16, per = Math.max(1, Math.round(rail.clientWidth / w));
    const first = Math.round(rail.scrollLeft / w) + 1, n = rail.children.length;
    setRailPos(n <= per ? `${n} of ${n}` : `${first}–${Math.min(n, first + per - 1)} of ${n}`);
  }, []);
  const slideRail = (d) => { const rail = railRef.current; const w = rail.children[0].offsetWidth + 16; rail.scrollBy({ left: d * w, behavior: "smooth" }); };
  useEffect(() => {
    const rail = railRef.current; updateRail();
    rail.addEventListener("scroll", updateRail, { passive: true }); window.addEventListener("resize", updateRail);
    return () => { rail.removeEventListener("scroll", updateRail); window.removeEventListener("resize", updateRail); };
  }, [updateRail, filter]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    railRef.current.scrollLeft = 0;
    gsap.fromTo(railRef.current.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.5, ease: "power2.out" });
  }, [filter]);

  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") { setFilm(false); setPrivacy(false); setMenu(false); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => { const l = lenisRef.current; if (!l) return; (film || privacy) ? l.stop() : l.start(); }, [film, privacy]);

  const R = RESORTS[shown];

  return (
    <>
      <header className={`hdr ${scrolled ? "solid" : ""} ${menu ? "open" : ""}`}>
        <a href="#top" className="logo" onClick={(e) => { e.preventDefault(); go("top"); }} aria-label="Komaneka, back to top">
          <img src="/img/logo-white.svg" alt="Komaneka" className="lw" width="128" height="31" />
          <img src="/img/logo-black.svg" alt="" className="lb" width="128" height="31" />
        </a>
        <nav aria-label="Main">
          {NAV.map(([id, l]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id); }}>{l}</a>)}
        </nav>
        <button className="btn sm" onClick={() => book()}>Book</button>
        <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><span /><span /></button>
      </header>

      <main id="top">
        {/* 1. HERO */}
        <section className="hero" aria-label="Komaneka Resorts">
          <div className="hero-stage" ref={heroRef}>
            {HERO.map((h, i) => (
              <div className="slide" key={h.img}>
                <img src={h.img} alt={`Komaneka at ${h.name}`} fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} />
              </div>
            ))}
            <div className="hero-shade" />
          </div>
          <div className="hero-copy">
            <Heading as="h1" text="Your home address in Bali" className="hero-h1" />
            <Words className="hero-p" text="Five boutique resorts in Ubud and Keramas, founded, designed and run by a Balinese couple from Ubud." />
            <div className="hero-cta">
              <button className="btn" onClick={() => book()}>Book your stay</button>
              <button className="btn ghost" onClick={() => setFilm(true)}><span className="play" aria-hidden="true" />Watch the film</button>
            </div>
          </div>
          <ol className="hero-dots" aria-label="Resort shown">
            {HERO.map((h, i) => <li key={h.name} className={i === slide ? "on" : ""}><span>{h.name}</span></li>)}
          </ol>
        </section>

        {/* 2. COLLECTION (signature) */}
        <section className="collection" id="resorts" aria-label="Five resorts">
          <span className="col-arch" aria-hidden="true" />
          <div className="col-inner">
            <div className="col-left">
              <Heading text="Five homes, five emblems" />
              <Words text="Each resort carries a carved Balinese emblem from the founders’ collection. Scroll or choose one to turn its canvas." />
              <div className="plinth-track" role="radiogroup" aria-label="Choose a resort"
                onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choose(Math.min(4, active + 1)); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); choose(Math.max(0, active - 1)); } }}>
                {RESORTS.map((r, i) => (
                  <button key={r.id} role="radio" aria-checked={active === i} tabIndex={active === i ? 0 : -1}
                    className={`plinth ${active === i ? "on" : ""}`} onClick={() => choose(i)}>
                    <span className="beam" aria-hidden="true" />
                    <img src={r.emblem} alt={r.emblemAlt} loading="lazy" />
                    <span className="pl-name">{r.name}</span>
                  </button>
                ))}
                <span className="progress" aria-hidden="true" />
              </div>
            </div>
            <div className="canvas-wrap">
              <article className="canvas" ref={cardRef} aria-live="polite">
                <img src={R.img} alt={`${R.full}, a room`} />
                <div className="canvas-info">
                  <h3>{R.full}</h3>
                  <p className="line">{R.line}</p>
                  <p>{R.text}</p>
                  <ul>{R.rooms.map((x) => <li key={x}>{x}</li>)}</ul>
                  <button className="btn" onClick={() => book(R.full)}>Book this home</button>
                </div>
              </article>
            </div>
          </div>
          <div className="preload" aria-hidden="true">{RESORTS.map((r) => <img key={r.id} src={r.img} alt="" loading="lazy" />)}</div>
        </section>

        {/* 3. GALLERY (flashlight) */}
        <section className="gallery" id="gallery" aria-label="The founders and the art gallery">
          <div className="gal-copy">
            <Heading text="It began as an art gallery" />
            <p className="gal-p">Komaneka Resorts is founded, designed and run by Koman W. Suteja and Mansri Trisniawati, a Balinese couple from Ubud. It was first introduced as an art gallery specialising in high-end Balinese and Indonesian contemporary art. Each resort reflects a contemporary interpretation of traditional Balinese style and architecture, and the Komaneka Fine Art Gallery still shows unique work by artists with new and exciting visions.</p>
            <p className="hint rv">Move your light across the wall to see the collection.</p>
          </div>
          <div className="wall" ref={wallRef}>
            <div className="cell a"><img className="wall-img" src="/img/g-2.webp" alt="Komaneka Fine Art Gallery" loading="lazy" /></div>
            <div className="cell b"><img className="wall-img" src="/img/g-1.webp" alt="Contemporary art in the Komaneka Fine Art Gallery" loading="lazy" /></div>
            <div className="cell d"><img className="wall-img" src="/img/g-3.webp" alt="The lobby of Komaneka at Keramas Beach" loading="lazy" /></div>
            <div className="dark" aria-hidden="true" />
          </div>
        </section>

        {/* 4. DINING & SPA */}
        <section className="dining" id="dining" aria-label="Dining and spa">
          <div className="dining-inner"><div className="dine-media"><img ref={tabImgRef} key={cur.img} src={cur.img} alt={cur.name} loading="lazy" /></div>
          <div className="dine-copy">
            <Heading text="At the table, then the spa" />
            <div className="tabs" role="tablist" aria-label="Dining or spa">
              {[["kitchens", "Kitchens"], ["spa", "Spa"]].map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setPick(0); }}>{l}</button>
              ))}
            </div>
            <div className="venues" role="tabpanel">
              {items.map((v, i) => (
                <button key={v.name} className={`venue ${i === pick ? "on" : ""}`} onClick={() => setPick(i)} aria-pressed={i === pick}>
                  <span className="v-name">{v.name}</span><span className="v-where">{v.where}</span>
                </button>
              ))}
            </div>
            <p className="v-text">{cur.text}</p>
            <p className="v-fact">{cur.fact}</p>
            <ul className="amen" aria-label="Included at every resort">
              {["Breakfast", "Afternoon tea", "Welcome drink", "Yoga", "Cultural activities"].map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
          </div>
        </section>

        {/* 5. CELEBRATIONS (flip cards) */}
        <section className="celebrations" id="celebrations" aria-label="Weddings, meetings and offers">
          <div className="cel-inner">
          <div className="cel-head">
            <Heading text="Gather in Ubud or by the sea" />
            <Words text="Weddings, meetings and the resorts’ special offers. Turn a card for the details." />
          </div>
          <div className="fcards">
            {CELEBRATIONS.map((c) => (
              <div className="fcard" key={c.name} tabIndex={0} onClick={(e) => e.currentTarget.classList.toggle("flip")}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.classList.toggle("flip"); } }}>
                <div className="fc-in">
                  <div className="fc-front"><img src={c.img} alt={c.name} loading="lazy" /><h3>{c.name}</h3></div>
                  <div className="fc-back"><h3>{c.name}</h3><p>{c.back}</p>
                    <button className="btn sm light" onClick={(e) => { e.stopPropagation(); book(null, c.topic); }}>Ask about this</button></div>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>

        {/* 6. VOICES */}
        <section className="voices" aria-label="Guest reviews">
          <div className="voi-side">
            <span className="voi-arch" aria-hidden="true" />
            <img src="/img/v-1.webp" alt="Guests making a Balinese offering" loading="lazy" />
            <img src="/img/v-3.webp" alt="Yoga at Komaneka at Bisma" loading="lazy" />
          </div>
          <div className="voi-main">
            <Heading text="What guests loved most" />
            <div className="filters" role="group" aria-label="Filter reviews by resort">
              {["All", ...RESORTS.map((r) => r.name)].map((f) => <button key={f} className={filter === f ? "on" : ""} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
            </div>
            <div className="rail" ref={railRef} tabIndex={0} aria-label="Reviews, drag or scroll sideways">
              {reviews.map((r) => (
                <figure className="review" key={r.n}>
                  <blockquote>{r.q}</blockquote>
                  <figcaption><b>{r.n}</b> · Komaneka at {r.r}</figcaption>
                </figure>
              ))}
            </div>
            <div className="rail-nav">
              <button aria-label="Previous reviews" onClick={() => slideRail(-1)}>←</button>
              <span aria-live="polite">{railPos}</span>
              <button aria-label="Next reviews" onClick={() => slideRail(1)}>→</button>
            </div>
          </div>
        </section>

        {/* 7. STAY */}
        <section className="stay" id="stay" aria-label="Book your stay">
          <div className="stay-left"><div className="stay-mask">
            <img className="stay-img" src="/img/hero-kbm.webp" alt="The infinity pool at Komaneka at Bisma" loading="lazy" />
          </div></div>
          <form className="stay-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <h2>Book your stay</h2>
            <p className="stay-sub">Reservations +62 361 8493040, every day 8 AM – 8 PM (GMT+8).</p>
            {sent ? (
              <p className="sent" role="status">Thank you. The reservations team will reply about {form.resort} within a day.</p>
            ) : (
              <div className="grid">
                <label className="field wide">Resort
                  <select value={form.resort} onChange={(e) => setForm({ ...form, resort: e.target.value })}>{RESORTS.map((r) => <option key={r.id}>{r.full}</option>)}</select></label>
                <label className="field">Arrival<input type="date" required /></label>
                <label className="field">Departure<input type="date" required /></label>
                <label className="field">Adults<select value={form.adults} onChange={(e) => setForm({ ...form, adults: e.target.value })}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
                <label className="field">Children<select value={form.children} onChange={(e) => setForm({ ...form, children: e.target.value })}>{[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
                <label className="field">Topic<select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{["Stay", "Wedding", "Meeting", "Floating lunch", "Coastal dinner"].map((n) => <option key={n}>{n}</option>)}</select></label>
                <label className="field">Email<input type="email" required autoComplete="email" /></label>
                <label className="field wide">Promo code (optional)<input type="text" /></label>
                <button className="btn field wide" type="submit">Send booking request</button>
              </div>
            )}
          </form>
        </section>
      </main>

      <footer className="ftr">
        <img src="/img/logo-white.svg" alt="Komaneka" width="110" height="26" />
        <ul>{RESORTS.map((r) => <li key={r.id}><b>{r.name}</b> <a href={`tel:${r.tel.replace(/\s/g, "")}`}>{r.tel}</a></li>)}</ul>
        <div className="f-end">
          <a href="https://wa.me/623618493040" target="_blank" rel="noopener">WhatsApp us</a>
          <button onClick={() => setPrivacy(true)}>Data privacy</button>
          <span>© 2026 Komaneka Resorts</span>
        </div>
      </footer>

      {film && (
        <div className="dialog" role="dialog" aria-modal="true" aria-label="Komaneka Resorts film" onClick={() => setFilm(false)}>
          <video src="/video/teaser.mp4" controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
          <button className="close" onClick={() => setFilm(false)} aria-label="Close">×</button>
        </div>
      )}
      {privacy && (
        <div className="dialog" role="dialog" aria-modal="true" aria-label="Data privacy" onClick={() => setPrivacy(false)}>
          <div className="pv" onClick={(e) => e.stopPropagation()}>
            <h2>Data privacy</h2>
            <p>Details you send through the booking form are used only to answer your reservation request and are not shared with third parties. Ask the reservations team at +62 361 8493040 to see or remove your data.</p>
            <button className="btn sm" onClick={() => setPrivacy(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
