"use client";

import { useEffect, useRef } from "react";
import { createRenderer, dusk } from "./renderer";

export function Grainient({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: ReturnType<typeof createRenderer> = null;
    let frame = 0;
    let lastTime = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      lastTime = 0;
    };

    const dispose = () => {
      stop();
      renderer?.dispose();
      renderer = null;
      canvas.style.visibility = "hidden";
    };

    const animate = (now: number) => {
      if (!renderer || document.hidden || motion.matches) return;
      const elapsed = lastTime ? (now - lastTime) / 1000 : 1 / 60;
      if (elapsed >= 1 / 60 - 0.001) {
        renderer.draw(Math.min(elapsed, 0.05));
        lastTime = now;
      }
      frame = requestAnimationFrame(animate);
    };

    const resize = () => {
      if (!renderer) return;
      if (!renderer.resize()) {
        dispose();
        return;
      }
      renderer.draw(0);
      canvas.style.visibility = "visible";
    };

    const resume = () => {
      stop();
      if (renderer && !motion.matches && !document.hidden) {
        frame = requestAnimationFrame(animate);
      }
    };

    const start = () => {
      dispose();
      renderer = createRenderer(canvas, motion.matches);
      resize();
      resume();
    };

    const onLoss = (event: Event) => {
      event.preventDefault();
      dispose();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLoss);
    canvas.addEventListener("webglcontextrestored", start);
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("change", start);
    start();

    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLoss);
      canvas.removeEventListener("webglcontextrestored", start);
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", start);
      dispose();
    };
  }, []);

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{ backgroundImage: `linear-gradient(${dusk.angle}deg, ${dusk.colors.join(", ")})` }}
    >
      <canvas ref={ref} className="invisible h-full w-full" />
    </div>
  );
}
