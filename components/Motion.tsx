"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.from(".hero h1 span", { yPercent: 110, duration: 1.2, stagger: 0.12, ease: "power4.out" });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.from(el, { autoAlpha: 0, y: 40, duration: 0.9, scrollTrigger: { trigger: el, start: "top 88%" } }));
      gsap.to(".campaign img", { yPercent: -15, scale: 1.1, ease: "none", scrollTrigger: { trigger: ".campaign", scrub: true } });
      return () => { gsap.ticker.remove(tick); lenis.destroy(); };
    });
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const track = document.querySelector<HTMLElement>(".track");
      if (!track) return;
      const distance = () => track.scrollWidth - window.innerWidth;
      gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: ".collections", pin: true, scrub: 0.5, end: () => `+=${distance()}`, invalidateOnRefresh: true, refreshPriority: 1 } });
    });
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const dot = document.querySelector<HTMLElement>(".cursor")!;
      const x = gsap.quickTo(dot, "x", { duration: 0.25 }), y = gsap.quickTo(dot, "y", { duration: 0.25 });
      const move = (e: PointerEvent) => {
        x(e.clientX); y(e.clientY);
        dot.classList.toggle("on", !!(e.target as Element).closest("a,button"));
      };
      // 3D tilt on product cards
      const tilt = (e: PointerEvent) => {
        const card = (e.target as Element).closest<HTMLElement>(".card");
        document.querySelectorAll<HTMLElement>(".card").forEach((c) => {
          if (c !== card) { c.style.transform = ""; return; }
          const r = c.getBoundingClientRect();
          c.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 10}deg) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -10}deg)`;
        });
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointermove", tilt);
      return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointermove", tilt); };
    });
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);
  return <div className="cursor" aria-hidden="true" />;
}
