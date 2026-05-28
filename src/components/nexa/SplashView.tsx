
"use client";

import { useEffect, useRef, useState } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";
import { shouldSkipSplash } from "@/lib/prefs";

const STATUSES = [
  "SECURE_CONNECTION_ESTABLISHED",
  "DECRYPTING_NODES",
  "ACCESSING_VOID",
];

export function SplashView() {
  const { setView, data } = useNexaStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [statusIndex, setStatusIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: { x: number; y: number; vx: number; vy: number }[] = [];
    let width = 0;
    let height = 0;
    let frameId = 0;

    function resize() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      };
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#05070d";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(109,40,217,0.55)";
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      frameId = requestAnimationFrame(draw);
    }

    resize();
    for (let i = 0; i < 60; i++) particles.push(createParticle());
    draw();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    if (shouldSkipSplash()) {
      setView(data.session ? "dashboard" : "auth");
      return;
    }
    const ticker = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUSES.length);
    }, 850);
    const done = setTimeout(() => {
      clearInterval(ticker);
      setView(data.session ? "dashboard" : "auth");
    }, 3200);
    return () => {
      clearInterval(ticker);
      clearTimeout(done);
    };
  }, [setView, data.session]);

  return (
    <section className="view splash-view">
      <canvas ref={canvasRef} className="bg-canvas" aria-hidden />
      <div className="splash-card glass flex flex-col items-center">
        <div className="relative flex items-center justify-center mb-4">
          <div className="absolute inset-0 bg-[#39FF14] blur-[60px] opacity-20 rounded-full scale-150"></div>
          <img
            src="/logo.png"
            alt="Nexa Logo"
            className="relative z-10 w-[55vw] max-w-[200px] md:max-w-[300px] h-auto drop-shadow-[0_0_20px_rgba(57,255,20,0.4)] object-contain"
          />
        </div>
        <p className="muted">Cyber Command Interface</p>
        <div className="loader-track">
          <div className={`loader-fill ${loaded ? "loaded" : ""}`} />
        </div>
        <p>
          <span>{STATUSES[statusIndex]}</span>
          <span className="cursor">_</span>
        </p>
      </div>
    </section>
  );
}
