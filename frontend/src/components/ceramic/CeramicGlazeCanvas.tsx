import React, { useEffect, useRef } from "react";
import type { FractureStatus, SeverityRating } from "../../config/kintsugi";

export interface GoldPourSignal {
  kind: "pour" | "repaired" | "rejected" | "fracture";
  seq: number;
}

interface CeramicGlazeCanvasProps {
  scrollProgress: number; // 0.0 (0°C Moon-White Celadon) -> 1.0 (Obsidian Urushi)
  pouring: boolean;
  focusStatus: FractureStatus;
  focusSeverity: SeverityRating;
  pourSignal: GoldPourSignal | null;
}

interface CrackPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

interface BranchCrack {
  anchorIdx: number;
  points: CrackPoint[];
  thickness: number;
  isHairline: boolean;
}

interface MakieDust {
  x: number;
  y: number;
  r: number;
  rot: number;
  vx: number;
  vy: number;
  alpha: number;
  isFlake: boolean;
  phase: number;
}

interface GoldSurgeWave {
  progress: number; // 0 -> 1.25 down the spine
  alpha: number;
  isWarmGold: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

// 4-Act Ceramic Glaze Mutation Palette:
// 0.00: Sunlit Moon-White Celadon -> 0.34: Misty Celadon Stone -> 0.68: Tenmoku Dark Kiln -> 1.00: Obsidian Urushi
function sampleGlazePalette(p: number): {
  top: [number, number, number];
  mid: [number, number, number];
  bot: [number, number, number];
} {
  const stops: Array<{
    pos: number;
    top: [number, number, number];
    mid: [number, number, number];
    bot: [number, number, number];
  }> = [
    { pos: 0.0, top: [238, 241, 237], mid: [224, 230, 226], bot: [204, 214, 211] },
    { pos: 0.33, top: [194, 206, 203], mid: [152, 169, 167], bot: [110, 130, 130] },
    { pos: 0.66, top: [54, 52, 49], mid: [31, 26, 23], bot: [18, 15, 13] },
    { pos: 1.0, top: [14, 12, 11], mid: [9, 8, 7], bot: [5, 5, 5] },
  ];

  const k = clamp(p, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (k >= a.pos && k <= b.pos) {
      const localT = (k - a.pos) / Math.max(0.0001, b.pos - a.pos);
      return {
        top: mixRgb(a.top, b.top, localT),
        mid: mixRgb(a.mid, b.mid, localT),
        bot: mixRgb(a.bot, b.bot, localT),
      };
    }
  }
  const last = stops[stops.length - 1];
  return { top: last.top, mid: last.mid, bot: last.bot };
}

// Deterministic organic main golden spine winding down the center of the vessel
function buildCeramicFractureNetwork(): {
  spine: CrackPoint[];
  branches: BranchCrack[];
  craquelure: Array<[CrackPoint, CrackPoint]>;
} {
  const spine: CrackPoint[] = [
    { x: 0.50, y: -0.02 },
    { x: 0.482, y: 0.08 },
    { x: 0.515, y: 0.16 },
    { x: 0.495, y: 0.24 },
    { x: 0.472, y: 0.32 },
    { x: 0.454, y: 0.41 },
    { x: 0.486, y: 0.49 },
    { x: 0.528, y: 0.57 },
    { x: 0.502, y: 0.66 },
    { x: 0.468, y: 0.75 },
    { x: 0.508, y: 0.84 },
    { x: 0.488, y: 0.93 },
    { x: 0.498, y: 1.04 },
  ];

  const branches: BranchCrack[] = [
    // Upper porcelain radiating gold veins
    {
      anchorIdx: 2,
      thickness: 3.4,
      isHairline: false,
      points: [
        spine[2],
        { x: 0.44, y: 0.135 },
        { x: 0.37, y: 0.105 },
        { x: 0.31, y: 0.115 },
      ],
    },
    {
      anchorIdx: 2,
      thickness: 2.8,
      isHairline: false,
      points: [
        spine[2],
        { x: 0.575, y: 0.145 },
        { x: 0.64, y: 0.11 },
        { x: 0.72, y: 0.085 },
      ],
    },
    // Mid-left CRITICAL branch
    {
      anchorIdx: 5,
      thickness: 4.2,
      isHairline: false,
      points: [
        spine[5],
        { x: 0.39, y: 0.435 },
        { x: 0.32, y: 0.47 },
        { x: 0.24, y: 0.462 },
        { x: 0.17, y: 0.488 },
      ],
    },
    // Mid-right HIGH branch
    {
      anchorIdx: 7,
      thickness: 3.8,
      isHairline: false,
      points: [
        spine[7],
        { x: 0.60, y: 0.595 },
        { x: 0.68, y: 0.635 },
        { x: 0.76, y: 0.618 },
        { x: 0.84, y: 0.648 },
      ],
    },
    // Lower-left LOW branch
    {
      anchorIdx: 9,
      thickness: 3.1,
      isHairline: false,
      points: [
        spine[9],
        { x: 0.405, y: 0.785 },
        { x: 0.33, y: 0.805 },
        { x: 0.26, y: 0.835 },
      ],
    },
    // Fine secondary celadon glaze cracks (unfilled hairline cracks giving authentic pottery realism)
    {
      anchorIdx: 1,
      thickness: 1.0,
      isHairline: true,
      points: [spine[1], { x: 0.38, y: 0.05 }, { x: 0.26, y: 0.02 }, { x: 0.15, y: 0.04 }],
    },
    {
      anchorIdx: 3,
      thickness: 1.0,
      isHairline: true,
      points: [spine[3], { x: 0.60, y: 0.27 }, { x: 0.71, y: 0.25 }, { x: 0.86, y: 0.29 }],
    },
    {
      anchorIdx: 4,
      thickness: 1.1,
      isHairline: true,
      points: [spine[4], { x: 0.36, y: 0.30 }, { x: 0.22, y: 0.34 }, { x: 0.09, y: 0.31 }],
    },
    {
      anchorIdx: 6,
      thickness: 1.0,
      isHairline: true,
      points: [spine[6], { x: 0.62, y: 0.46 }, { x: 0.77, y: 0.49 }, { x: 0.91, y: 0.44 }],
    },
    {
      anchorIdx: 8,
      thickness: 1.0,
      isHairline: true,
      points: [spine[8], { x: 0.61, y: 0.71 }, { x: 0.75, y: 0.74 }, { x: 0.88, y: 0.79 }],
    },
  ];

  // Subtle geometric porcelain tile craquelure web visible across the celadon glaze
  const craquelure: Array<[CrackPoint, CrackPoint]> = [
    [{ x: 0.04, y: 0.12 }, { x: 0.22, y: 0.19 }],
    [{ x: 0.22, y: 0.19 }, { x: 0.37, y: 0.105 }],
    [{ x: 0.22, y: 0.19 }, { x: 0.16, y: 0.36 }],
    [{ x: 0.84, y: 0.06 }, { x: 0.72, y: 0.21 }],
    [{ x: 0.72, y: 0.21 }, { x: 0.94, y: 0.27 }],
    [{ x: 0.72, y: 0.21 }, { x: 0.62, y: 0.38 }],
    [{ x: 0.08, y: 0.56 }, { x: 0.24, y: 0.462 }],
    [{ x: 0.24, y: 0.462 }, { x: 0.18, y: 0.72 }],
    [{ x: 0.88, y: 0.54 }, { x: 0.76, y: 0.618 }],
    [{ x: 0.76, y: 0.618 }, { x: 0.83, y: 0.82 }],
  ];

  return { spine, branches, craquelure };
}

function createMakieDust(): MakieDust[] {
  const list: MakieDust[] = [];
  for (let i = 0; i < 135; i++) {
    const isFlake = i % 9 === 0;
    list.push({
      x: Math.random(),
      y: Math.random(),
      r: isFlake ? 2.4 + Math.random() * 3.8 : 0.65 + Math.random() * 1.65,
      rot: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.00012,
      vy: -(0.00005 + Math.random() * 0.00016),
      alpha: isFlake ? 0.45 + Math.random() * 0.45 : 0.22 + Math.random() * 0.58,
      isFlake,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return list;
}

export const CeramicGlazeCanvas: React.FC<CeramicGlazeCanvasProps> = (props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef<CeramicGlazeCanvasProps>(props);
  propsRef.current = props;

  const stateRef = useRef({
    w: 1440,
    h: 900,
    smoothScroll: 0,
    mouseX: 0.5,
    mouseY: 0.4,
    smoothMouseX: 0.5,
    smoothMouseY: 0.4,
    pourMix: 0,
    network: buildCeramicFractureNetwork(),
    dust: createMakieDust(),
    surges: [] as GoldSurgeWave[],
    lastSignalSeq: 0,
  });

  useEffect(() => {
    const sig = props.pourSignal;
    if (!sig || sig.seq === stateRef.current.lastSignalSeq) return;
    stateRef.current.lastSignalSeq = sig.seq;
    stateRef.current.surges.push({
      progress: 0,
      alpha: 1,
      isWarmGold: sig.kind !== "rejected",
    });
  }, [props.pourSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      stateRef.current.w = w;
      stateRef.current.h = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.mouseX = e.clientX / Math.max(1, window.innerWidth);
      stateRef.current.mouseY = e.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Trace smooth ceramic fracture polyline with subtle parallax drift
    const traceCrackPath = (
      pts: CrackPoint[],
      w: number,
      h: number,
      scrollOffsetY: number
    ) => {
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const px = pt.x * w;
        const py = pt.y * h - scrollOffsetY;
        if (idx === 0) ctx.moveTo(px, py);
        else {
          const prev = pts[idx - 1];
          const midX = ((prev.x + pt.x) * 0.5) * w;
          const midY = ((prev.y + pt.y) * 0.5) * h - scrollOffsetY;
          ctx.quadraticCurveTo(prev.x * w, prev.y * h - scrollOffsetY, midX, midY);
          if (idx === pts.length - 1) ctx.lineTo(px, py);
        }
      });
    };

    // Renders a realistic multi-pass 3D molten 24K gold lacquer seam (recessed shadow + gold body + specular ridge)
    const drawGoldSeam = (
      pts: CrackPoint[],
      baseWidth: number,
      w: number,
      h: number,
      scrollOffsetY: number,
      time: number,
      goldRichness: number, // 0..1 (open dark crack vs filled 24K gold)
      pourHeat: number,
      mouseYNorm: number
    ) => {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Pass 1: Recessed porcelain fracture bevel shadow
      traceCrackPath(pts, w, h, scrollOffsetY);
      ctx.strokeStyle = "rgba(18, 14, 10, 0.52)";
      ctx.lineWidth = baseWidth + 4.2;
      ctx.stroke();

      // Pass 2: Warm porcelain edge catch-light on opposite lip
      ctx.save();
      ctx.translate(1.4, 1.0);
      traceCrackPath(pts, w, h, scrollOffsetY);
      ctx.strokeStyle = "rgba(255, 250, 236, 0.24)";
      ctx.lineWidth = baseWidth + 1.8;
      ctx.stroke();
      ctx.restore();

      if (goldRichness < 0.08) {
        ctx.restore();
        return;
      }

      // Pass 3: Deep antique 24K gold lacquer base body
      const sheenY = (mouseYNorm * 0.65 + 0.18 + Math.sin(time * 0.7) * 0.08) * h;
      const goldGrad = ctx.createLinearGradient(0, sheenY - h * 0.45, 0, sheenY + h * 0.45);
      goldGrad.addColorStop(0.0, `rgba(154, 106, 30, ${0.88 * goldRichness})`);
      goldGrad.addColorStop(0.32, `rgba(218, 168, 68, ${0.96 * goldRichness})`);
      goldGrad.addColorStop(0.5, `rgba(255, 236, 174, ${goldRichness})`);
      goldGrad.addColorStop(0.68, `rgba(206, 152, 52, ${0.95 * goldRichness})`);
      goldGrad.addColorStop(1.0, `rgba(132, 88, 24, ${0.86 * goldRichness})`);

      traceCrackPath(pts, w, h, scrollOffsetY);
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = baseWidth * (0.85 + pourHeat * 0.25);
      ctx.stroke();

      // Pass 4: Molten kiln glow aura when actively pouring or in dark Tenmoku zone
      if (pourHeat > 0.05) {
        traceCrackPath(pts, w, h, scrollOffsetY);
        ctx.strokeStyle = `rgba(255, 214, 118, ${pourHeat * 0.34})`;
        ctx.lineWidth = baseWidth * 3.1;
        ctx.stroke();
      }

      // Pass 5: Crisp liquid-gold specular crown highlight
      ctx.save();
      ctx.translate(-0.75, -0.75);
      traceCrackPath(pts, w, h, scrollOffsetY);
      ctx.strokeStyle = `rgba(255, 250, 224, ${(0.58 + pourHeat * 0.35) * goldRichness})`;
      ctx.lineWidth = Math.max(1.1, baseWidth * 0.32);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    const tick = (nowMs: number) => {
      const time = nowMs * 0.001;
      const st = stateRef.current;
      const p = propsRef.current;
      const { w, h } = st;

      st.smoothScroll += (p.scrollProgress - st.smoothScroll) * 0.085;
      st.smoothMouseX += (st.mouseX - st.smoothMouseX) * 0.06;
      st.smoothMouseY += (st.mouseY - st.smoothMouseY) * 0.06;
      st.pourMix += ((p.pouring ? 1 : 0) - st.pourMix) * 0.07;

      const s = st.smoothScroll;
      const pal = sampleGlazePalette(s);

      // 1. Continuous Glaze Surface Base Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
      bgGrad.addColorStop(0.54, `rgb(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]})`);
      bgGrad.addColorStop(1, `rgb(${pal.bot[0]}, ${pal.bot[1]}, ${pal.bot[2]})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Act 01 (0°C) Directional Warm Museum Sunlight Reflection on Moon-White Porcelain
      const sunAlpha = 1 - smoothstep(0.18, 0.56, s);
      if (sunAlpha > 0.01) {
        const sunGrad = ctx.createRadialGradient(
          w * (0.18 + (st.smoothMouseX - 0.5) * 0.08),
          h * 0.14,
          20,
          w * 0.25,
          h * 0.24,
          w * 0.72
        );
        sunGrad.addColorStop(0, `rgba(255, 252, 244, ${sunAlpha * 0.65})`);
        sunGrad.addColorStop(0.45, `rgba(246, 243, 234, ${sunAlpha * 0.24})`);
        sunGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Act 03 (1250°C) Yohen Tenmoku Iridescent Kiln Halo (burnt amber rim + deep cobalt oil-spot ring)
      const kilnAlpha =
        smoothstep(0.42, 0.64, s) * (1 - smoothstep(0.84, 0.99, s));
      if (kilnAlpha > 0.01) {
        const cx = w * 0.5;
        const cy = h * 0.52;
        const maxR = Math.min(w, h) * 0.54;

        // Warm kiln ember halo
        const emberHalo = ctx.createRadialGradient(cx, cy, maxR * 0.18, cx, cy, maxR);
        emberHalo.addColorStop(0, `rgba(28, 38, 52, ${kilnAlpha * 0.45})`);
        emberHalo.addColorStop(0.55, `rgba(176, 98, 42, ${kilnAlpha * (0.28 + st.pourMix * 0.2)})`);
        emberHalo.addColorStop(0.76, `rgba(114, 62, 24, ${kilnAlpha * 0.18})`);
        emberHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = emberHalo;
        ctx.fillRect(0, 0, w, h);

        // Subtle Yohen cobalt-silver oil spots orbiting the dark glaze
        ctx.save();
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + time * 0.04;
          const dist = maxR * (0.58 + (i % 3) * 0.11);
          const ox = cx + Math.cos(ang) * dist;
          const oy = cy + Math.sin(ang) * dist * 0.85;
          const spotR = 14 + (i % 4) * 9;
          const sg = ctx.createRadialGradient(ox, oy, 1, ox, oy, spotR);
          sg.addColorStop(0, `rgba(88, 128, 168, ${kilnAlpha * 0.22})`);
          sg.addColorStop(0.6, `rgba(196, 134, 68, ${kilnAlpha * 0.12})`);
          sg.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(ox, oy, spotR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Fine Unfilled Porcelain Glaze Craquelure Network (strongest in Celadon & Stone stages)
      const scrollParallax = (s - 0.35) * h * 0.16;
      const craqAlpha = (1 - smoothstep(0.45, 0.82, s)) * 0.26;
      if (craqAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(54, 64, 60, ${craqAlpha})`;
        ctx.lineWidth = 0.85;
        st.network.craquelure.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(a.x * w, a.y * h - scrollParallax);
          ctx.lineTo(b.x * w, b.y * h - scrollParallax);
          ctx.stroke();
        });

        st.network.branches
          .filter((b) => b.isHairline)
          .forEach((br) => {
            traceCrackPath(br.points, w, h, scrollParallax);
            ctx.strokeStyle = `rgba(42, 52, 48, ${craqAlpha * 1.15})`;
            ctx.lineWidth = br.thickness;
            ctx.stroke();
          });
        ctx.restore();
      }

      // 5. Continuous Vertical 24K Gold Kintsugi Fracture Spine & Branching Seams
      // Slightly fades at the very bottom Obsidian Urushi slate so the slate reads cleanly
      const spineFade = 1 - smoothstep(0.84, 0.98, s) * 0.65;
      const baseGoldRichness =
        p.focusStatus === "OPEN" && !p.pouring
          ? 0.72 * spineFade
          : p.focusStatus === "REJECTED"
            ? 0.48 * spineFade
            : 1.0 * spineFade;
      const heatBoost = Math.max(st.pourMix, kilnAlpha * 0.55);

      // Draw major branching gold veins first
      st.network.branches
        .filter((b) => !b.isHairline)
        .forEach((br) => {
          drawGoldSeam(
            br.points,
            br.thickness,
            w,
            h,
            scrollParallax,
            time,
            baseGoldRichness * 0.92,
            heatBoost * 0.8,
            st.smoothMouseY
          );
        });

      // Draw hero central vertical golden river spine
      drawGoldSeam(
        st.network.spine,
        6.4,
        w,
        h,
        scrollParallax,
        time,
        baseGoldRichness,
        heatBoost,
        st.smoothMouseY
      );

      // 6. Active Liquid Gold Surge Wave racing down the central fracture when lever is pulled
      st.surges = st.surges.filter((surge) => {
        surge.progress += 0.018;
        surge.alpha *= 0.978;
        if (surge.progress > 1.25 || surge.alpha < 0.03) return false;

        const targetY = surge.progress * h;
        const surgeGrad = ctx.createRadialGradient(
          w * 0.5,
          targetY,
          8,
          w * 0.5,
          targetY,
          Math.min(w, h) * 0.28
        );
        if (surge.isWarmGold) {
          surgeGrad.addColorStop(0, `rgba(255, 248, 206, ${surge.alpha * 0.78})`);
          surgeGrad.addColorStop(0.4, `rgba(242, 192, 74, ${surge.alpha * 0.36})`);
          surgeGrad.addColorStop(1, "rgba(242, 192, 74, 0)");
        } else {
          surgeGrad.addColorStop(0, `rgba(220, 88, 72, ${surge.alpha * 0.55})`);
          surgeGrad.addColorStop(1, "rgba(220, 88, 72, 0)");
        }
        ctx.fillStyle = surgeGrad;
        ctx.fillRect(0, targetY - 260, w, 520);
        return true;
      });

      // 7. Act 03-04 Maki-e Gold Dust & Floating Gold Leaf Flakes (drifting across Tenmoku & Urushi)
      const makieAlpha = smoothstep(0.48, 0.78, s) * 0.95 + st.pourMix * 0.45;
      if (makieAlpha > 0.02) {
        st.dust.forEach((d) => {
          d.y += d.vy * (1 + st.pourMix * 2.5);
          d.x += d.vx + Math.sin(time * 0.9 + d.phase) * 0.00008;
          if (d.y < -0.02) d.y = 1.02;
          if (d.x < -0.02) d.x = 1.02;
          if (d.x > 1.02) d.x = -0.02;

          let px = d.x * w;
          let py = d.y * h;

          // Subtle cursor breeze displacement on fine maki-e powder
          const dx = px - st.smoothMouseX * w;
          const dy = py - st.smoothMouseY * h;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const push = (1 - dist / 140) * 14;
            px += (dx / dist) * push;
            py += (dy / dist) * push;
          }

          const shimmer = 0.55 + 0.45 * Math.sin(time * 2.8 + d.phase);
          const a = Math.min(1, d.alpha * shimmer * makieAlpha);

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(d.rot + time * 0.15);
          if (d.isFlake) {
            // Irregular polygonal gold-leaf maki-e flake
            ctx.fillStyle = `rgba(236, 194, 96, ${a})`;
            ctx.beginPath();
            ctx.moveTo(-d.r, -d.r * 0.6);
            ctx.lineTo(d.r * 0.9, -d.r * 0.9);
            ctx.lineTo(d.r * 1.1, d.r * 0.7);
            ctx.lineTo(-d.r * 0.7, d.r * 0.95);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(248, 214, 126, ${a})`;
            ctx.beginPath();
            ctx.arc(0, 0, d.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
};
