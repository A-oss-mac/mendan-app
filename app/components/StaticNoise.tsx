"use client";

import { useEffect, useRef } from "react";

interface StaticNoiseProps {
  active: boolean;
}

export default function StaticNoise({ active }: StaticNoiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const drawStatic = () => {
      const w = canvas.width;
      const h = canvas.height;
      const imageData = ctx.createImageData(w, h);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        data[i] = v;     // R
        data[i + 1] = v; // G
        data[i + 2] = v; // B
        data[i + 3] = Math.random() > 0.35 ? 210 : 0;
      }

      ctx.putImageData(imageData, 0, 0);
      rafRef.current = requestAnimationFrame(drawStatic);
    };

    if (active) {
      drawStatic();
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="static-noise-canvas"
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9998,
        pointerEvents: "none",
        opacity: active ? 1 : 0,
        transition: "opacity 0.1s ease",
        mixBlendMode: "screen",
      }}
    />
  );
}
