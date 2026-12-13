"use client";
import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
const loops: Record<string, [number, number]> = {
  effective: [291, 450],
  science: [190, 532],
  motivated: [200, 300],
  personalized: [188, 376],
};
export default function FeatureArt({ name }: { name: string }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frameElement = frame.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let animation: AnimationItem | undefined,
      visible = false,
      pending = false,
      disposed = false,
      ready = false;
    async function sync() {
      if (disposed) return;
      if (!visible || motion.matches || document.hidden) {
        animation?.pause();
        if (motion.matches) frameElement.classList.remove("playing");
        return;
      }
      if (animation) {
        if (ready) {
          frameElement.classList.add("playing");
          animation.play();
        }
        return;
      }
      if (pending) return;
      pending = true;
      try {
        const { default: lottie } = await import("lottie-web");
        if (disposed) return;
        animation = lottie.loadAnimation({
          container: frameElement,
          renderer: "svg",
          path: "/art/upper/" + name + ".json",
          loop: false,
          autoplay: false,
        });
        animation.setSubframe(false);
        animation.addEventListener("DOMLoaded", () => {
          ready = true;
          void sync();
        });
        animation.addEventListener("complete", () => {
          if (animation) {
            animation.loop = true;
            animation.playSegments(loops[name], true);
            void sync();
          }
        });
      } finally {
        pending = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void sync();
    });
    observer.observe(frameElement);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      animation?.destroy();
    };
  }, [name]);
  return (
    <div className="feature-art" aria-hidden="true">
      <img alt="" src={"/art/" + name + ".svg"} />
      <div ref={frame} />
    </div>
  );
}
