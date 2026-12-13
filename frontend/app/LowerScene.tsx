"use client";
import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
const scenes = {
  mobile: { poster: "mobile.svg", layers: ["mobile-loop", "mobile-scroll"] },
  super: { poster: "super.svg", layers: ["super"] },
  exam: { poster: "lower/exam.svg", layers: ["exam"] },
  ending: { poster: "ending.svg", layers: ["end-loop", "end-scroll"] },
};
export default function LowerScene({ kind }: { kind: keyof typeof scenes }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let active = false,
      started = false,
      disposed = false,
      ready = 0,
      tick = 0,
      position = -1;
    const animations: AnimationItem[] = [];
    const layered = scenes[kind].layers.length === 2;
    const cta =
      kind === "ending" ? element.closest("section")?.querySelector("a") : null;
    let hoverAt = 0;
    function hover() {
      hoverAt = performance.now() + 100;
      schedule();
    }
    function leave() {
      hoverAt = 0;
      schedule();
    }
    cta?.addEventListener("mouseenter", hover);
    cta?.addEventListener("mouseleave", leave);
    cta?.addEventListener("focus", hover);
    cta?.addEventListener("blur", leave);
    function scrub() {
      tick = 0;
      if (!active || motion.matches || !layered || ready !== 2) return;
      if (hoverAt) {
        const elapsed = performance.now() - hoverAt;
        if (elapsed >= 0)
          animations[1].goToAndStop(
            46 + (Math.floor(elapsed * 0.03) % 16),
            true,
          );
        tick = requestAnimationFrame(scrub);
        return;
      }
      const box = element.getBoundingClientRect();
      const top = box.top + box.height * (kind === "mobile" ? 0.26 : 0.751);
      const distance =
        kind === "mobile"
          ? innerHeight + box.height * 0.44
          : box.height * 0.023;
      const target =
        Math.max(0, Math.min(1, (innerHeight - top) / distance)) *
        (animations[1].totalFrames - 1);
      position = position < 0 ? target : position + (target - position) * 0.24;
      animations[1].goToAndStop(position, true);
      if (Math.abs(target - position) > 0.08)
        tick = requestAnimationFrame(scrub);
    }
    function schedule() {
      if (!tick && active) tick = requestAnimationFrame(scrub);
    }
    function update() {
      if (disposed) return;
      const play =
        active && !motion.matches && ready === scenes[kind].layers.length;
      element.classList.toggle(
        "animated",
        !motion.matches && ready === scenes[kind].layers.length,
      );
      if (play) {
        animations[0].play();
        schedule();
      } else animations.forEach((a) => a.pause());
    }
    async function load() {
      if (started || motion.matches) return;
      started = true;
      const { default: lottie } = await import("lottie-web");
      if (disposed) return;
      for (const [index, name] of scenes[kind].layers.entries()) {
        const item = lottie.loadAnimation({
          container:
            element.querySelectorAll<HTMLElement>(".draw-layer")[index],
          renderer: "svg",
          path: "/art/lower/" + name + ".json",
          autoplay: false,
          loop: index === 0 && kind !== "super",
        });
        animations.push(item);
        item.setSubframe(false);
        item.addEventListener("DOMLoaded", () => {
          ready++;
          update();
        });
        if (kind === "super")
          item.addEventListener("complete", () => {
            item.loop = true;
            item.playSegments([35, 156], true);
            update();
          });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) void load();
      update();
    });
    observer.observe(element);
    function preference() {
      if (active) void load();
      update();
    }
    motion.addEventListener("change", preference);
    if (layered) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    return () => {
      disposed = true;
      observer.disconnect();
      cta?.removeEventListener("mouseenter", hover);
      cta?.removeEventListener("mouseleave", leave);
      cta?.removeEventListener("focus", hover);
      cta?.removeEventListener("blur", leave);
      cancelAnimationFrame(tick);
      motion.removeEventListener("change", preference);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      animations.forEach((a) => a.destroy());
    };
  }, [kind]);
  return (
    <div
      ref={root}
      aria-hidden="true"
      className={"lower-scene " + kind + "-scene"}
    >
      <img alt="" src={"/art/" + scenes[kind].poster} />
      {scenes[kind].layers.map((name) => (
        <div key={name} className="draw-layer" />
      ))}
    </div>
  );
}
