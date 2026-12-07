"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  crystal: boolean;
  rotation: number;
  rotSpeed: number;
  tint: "white" | "ice";
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
  strokeStyle: string,
  glowColor: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1, r * 0.19);
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = r * 0.9;

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    // Tiny crystalline side branches
    const branchStart = -r * 0.56;
    const branchLen = r * 0.28;
    ctx.moveTo(0, branchStart);
    ctx.lineTo(-branchLen * 0.72, branchStart - branchLen * 0.72);
    ctx.moveTo(0, branchStart);
    ctx.lineTo(branchLen * 0.72, branchStart - branchLen * 0.72);
    ctx.stroke();
  }

  ctx.restore();
}

export default function WinterSnowfall() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (pathname === "/teachers" || pathname.startsWith("/teachers/")) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;
    let isDark =
      document.documentElement.getAttribute("data-theme") === "dark";

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const createFlake = (randomY: boolean): Flake => {
      const crystal = Math.random() < 0.28;
      const radius = crystal
        ? 4.2 + Math.random() * 4.6
        : 1.4 + Math.random() * 2.9;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -14 - Math.random() * 32,
        radius,
        speedY: crystal
          ? 24 + Math.random() * 26
          : 18 + Math.random() * 32,
        speedX: -5 + Math.random() * 14,
        swayAmp: 10 + Math.random() * 22,
        swayFreq: 0.45 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        alpha: crystal
          ? 0.52 + Math.random() * 0.34
          : 0.36 + Math.random() * 0.44,
        crystal,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.65,
        tint: Math.random() < 0.42 ? "ice" : "white",
      };
    };

    const syncSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width <= 760 ? 34 : 58;
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      } else {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!reduceMotion) {
          f.y += f.speedY * dt;
          f.x +=
            (f.speedX + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp) *
            dt;
          f.rotation += f.rotSpeed * dt;

          if (f.y > height + 18) {
            flakes[i] = createFlake(false);
            continue;
          }
          if (f.x > width + 20) f.x = -16;
          if (f.x < -20) f.x = width + 16;
        }

        if (f.crystal) {
          const stroke = isDark
            ? f.tint === "ice"
              ? `rgba(176, 236, 255, ${f.alpha})`
              : `rgba(255, 255, 255, ${f.alpha})`
            : f.tint === "ice"
              ? `rgba(74, 168, 224, ${Math.min(0.75, f.alpha * 0.9)})`
              : `rgba(255, 255, 255, ${Math.min(0.92, f.alpha + 0.1)})`;
          const glow = isDark
            ? "rgba(126, 228, 255, 0.45)"
            : "rgba(56, 152, 204, 0.35)";
          drawCrystal(ctx, f.x, f.y, f.radius, f.rotation, stroke, glow);
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          if (isDark) {
            ctx.fillStyle =
              f.tint === "ice"
                ? `rgba(184, 238, 255, ${f.alpha})`
                : `rgba(255, 255, 255, ${f.alpha})`;
            ctx.shadowColor = "rgba(116, 222, 255, 0.45)";
            ctx.shadowBlur = f.radius * 2.2;
          } else {
            ctx.fillStyle =
              f.tint === "ice"
                ? `rgba(122, 198, 238, ${f.alpha * 0.72})`
                : `rgba(255, 255, 255, ${Math.min(0.95, f.alpha + 0.14)})`;
            ctx.shadowColor = "rgba(62, 150, 200, 0.34)";
            ctx.shadowBlur = f.radius * 2;
          }
          ctx.fill();
          ctx.restore();
        }
      }

      if (!reduceMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      lastTime = performance.now();
      renderFrame(lastTime);
    };

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (reduceMotion) renderFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const handleVisibility = () => {
      if (!document.hidden && !reduceMotion) {
        startLoop();
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      startLoop();
    };

    syncSize();
    startLoop();

    window.addEventListener("resize", syncSize);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", syncSize);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [pathname]);

  if (pathname === "/teachers" || pathname.startsWith("/teachers/")) return null;

  return (
    <canvas
      ref={canvasRef}
      className="winter-snow-canvas"
      aria-hidden="true"
    />
  );
}
