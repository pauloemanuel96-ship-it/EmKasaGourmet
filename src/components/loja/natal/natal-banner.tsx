"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const BULBS = [
  "#ffd27a",
  "#ff5a4d",
  "#6bdf8a",
  "#ffd27a",
  "#58c8ff",
  "#ff8ad8",
];

/** Dias até a noite de Natal (24/12), no horário de Brasília. */
function daysToChristmas(now: Date): number {
  const year = now.getUTCFullYear();
  let eve = Date.UTC(year, 11, 24, 3);
  if (now.getTime() > Date.UTC(year, 11, 26, 3))
    eve = Date.UTC(year + 1, 11, 24, 3);
  return Math.max(0, Math.ceil((eve - now.getTime()) / 86_400_000));
}

/**
 * Chamada de Natal na home (D-053): a foto da mesa de Natal em movimento lento,
 * neve em canvas 2D que desvia do dedo ou do mouse, varal de luzes e a
 * contagem para o Natal. Leve de propósito (sem WebGL nem vídeo): o 3D e o
 * vídeo ficam na página /natal.
 */
export function NatalBanner() {
  const boxRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      setDays(daysToChristmas(new Date())),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!box || !canvas || !g) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    const mouse = { x: -999, y: -999 };
    const flakes = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.4,
      v: 0.03 + Math.random() * 0.06,
      p: Math.random() * 6.28,
      ox: 0,
      oy: 0,
    }));
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    let last = performance.now();
    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) {
        if (!reduce) {
          f.y += f.v * dt;
          if (f.y > 1.05) {
            f.y = -0.05;
            f.x = Math.random();
          }
        }
        const x = f.x * w + Math.sin(now / 1400 + f.p) * 10;
        const y = f.y * h;
        const dx = x + f.ox - mouse.x;
        const dy = y + f.oy - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 90 && d > 0.1) {
          f.ox += (dx / d) * (90 - d) * 0.12;
          f.oy += (dy / d) * (90 - d) * 0.12;
        }
        f.ox *= 0.94;
        f.oy *= 0.94;
        g.beginPath();
        g.arc(x + f.ox, y + f.oy, f.r, 0, Math.PI * 2);
        g.fill();
      }
      if (running && !reduce) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (reduce && !raf) raf = requestAnimationFrame(draw);
    };
    const leave = () => {
      mouse.x = mouse.y = -999;
    };
    const visibility = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    size();
    visibility.observe(box);
    window.addEventListener("resize", size);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      window.removeEventListener("resize", size);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section
      aria-label="Natal Emkasa"
      className="mx-auto mt-10 max-w-6xl px-4 sm:px-6"
    >
      <Link
        ref={boxRef}
        href="/natal"
        className="group relative isolate flex min-h-[34rem] items-end overflow-hidden rounded-(--radius-media) text-[#faf6ee] shadow-[0_30px_80px_-30px_rgba(61,18,22,0.8)] sm:min-h-[30rem] md:items-center"
      >
        {/* a mesa de Natal, em zoom lento e contínuo */}
        <Image
          src="/fotos/ceia-natal.webp"
          alt="Mesa de Natal com peru assado, figos, minissanduíches e bolo"
          fill
          sizes="(min-width: 1152px) 1104px, 100vw"
          quality={90}
          className="natal-kenburns -z-20 object-cover object-[28%_center] md:object-center"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1a0a0c] via-[#3d1216]/60 to-transparent md:bg-gradient-to-r md:from-[#1a0a0c]/95 md:via-[#3d1216]/60 md:to-transparent"
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {/* varal de luzes */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 flex h-10 items-start justify-around px-3"
        >
          <span className="absolute inset-x-0 top-2 h-4 rounded-[50%] border-b border-[#faf6ee]/25" />
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="natal-bulb relative size-2.5 rounded-full sm:size-3"
              style={{
                marginTop: `${10 + Math.sin((i / 13) * Math.PI) * 9}px`,
                background: BULBS[i % BULBS.length],
                boxShadow: `0 0 12px 3px ${BULBS[i % BULBS.length]}`,
                animationDelay: `${(i % 5) * 0.37}s`,
              }}
            />
          ))}
        </span>
        <span className="relative flex max-w-xl flex-col gap-4 px-6 pt-40 pb-8 sm:px-12 sm:pb-12 md:py-14">
          <span className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#f3dfa2] uppercase">
              <span aria-hidden="true" className="fit-dot" />
              Natal Emkasa
            </span>
            {days !== null && days > 0 && (
              <span className="rounded-full border border-[#f3dfa2]/40 bg-[#1a0a0c]/40 px-3 py-1 text-xs font-medium text-[#faf6ee] backdrop-blur-sm">
                {days === 1 ? "Falta 1 dia" : `Faltam ${days} dias`} para o
                Natal
              </span>
            )}
          </span>
          <span className="font-serif text-4xl leading-[1.05] sm:text-6xl">
            A mesa que a sua família{" "}
            <em className="text-[#f3dfa2]">vai lembrar.</em>
          </span>
          <span className="text-[#faf6ee]/85 sm:text-lg">
            Combos para 6 pessoas a partir de R$ 450 ou monte o seu com 3 pratos
            e ganhe 5%. Encomendas até 23 de dezembro.
          </span>
          <span className="mt-1 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[#f3dfa2] px-6 font-semibold text-[#3d1216] shadow-[0_0_28px_rgba(243,223,162,0.45)] transition-transform group-hover:translate-x-1 group-active:scale-[0.97]">
            Montar minha ceia
            <span aria-hidden="true">→</span>
          </span>
        </span>
        <span className="absolute right-4 bottom-3 text-[11px] text-[#faf6ee]/55">
          Imagem ilustrativa
        </span>
      </Link>
    </section>
  );
}
