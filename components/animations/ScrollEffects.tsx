"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export default function ScrollEffects() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cursor = document.querySelector<HTMLElement>(".cursor-follower");
    if (reducedMotion) return;

    let targetY = window.scrollY;
    let lastWheel = 0;
    let scrollTween: gsap.core.Tween | undefined;
    const moveCursor = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !cursor) return;
      gsap.to(cursor, { x: event.clientX, y: event.clientY, autoAlpha: 1, duration: 0.18, ease: "power2.out", overwrite: true });
    };
    const smoothWheel = (event: WheelEvent) => {
      if (!event.cancelable || event.ctrlKey || !event.deltaY || (event.target instanceof Element && event.target.closest("textarea"))) return;
      const now = performance.now();
      if (now - lastWheel > 120) targetY = window.scrollY;
      lastWheel = now;
      targetY = gsap.utils.clamp(0, document.documentElement.scrollHeight - window.innerHeight, targetY + event.deltaY);
      event.preventDefault();
      scrollTween = gsap.to(window, { duration: 0.8, scrollTo: { y: targetY, autoKill: false }, ease: "power3.out", overwrite: true });
    };

    if (finePointer && cursor) {
      gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      window.addEventListener("pointermove", moveCursor);
    }
    window.addEventListener("wheel", smoothWheel, { passive: false });
    return () => {
      window.removeEventListener("pointermove", moveCursor);
      window.removeEventListener("wheel", smoothWheel);
      scrollTween?.kill();
      if (cursor) gsap.killTweensOf(cursor);
    };
  }, []);

  return <div className="cursor-follower" aria-hidden="true" />;
}
