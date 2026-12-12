import React, { useEffect, useRef } from "react";
import type { FractureStatus, SeverityRating } from "../../config/kintsugi";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface MoltenCrucibleRingProps {
  status: FractureStatus;
  severity: SeverityRating;
  quorumVotes: number; // 0..5
  confidenceScore: number; // 0..100
  pouring: boolean;
}

/**
 * 5-Node Optimistic Democracy Molten Gold Crucible embedded in the 1250°C Tenmoku Kiln.
 * Mirrors the sculpted pentagonal liquid-gold ring from the KINTSUGI concept artwork.
 */
export const MoltenCrucibleRing: React.FC<MoltenCrucibleRingProps> = ({
  status,
  severity,
  quorumVotes,
  confidenceScore,
  pouring,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ status, severity, quorumVotes, confidenceScore, pouring });
  propsRef.current = { status, severity, quorumVotes, confidenceScore, pouring };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(220, Math.min(rect.width, rect.height));
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (nowMs: number) => {
      const time = nowMs * 0.001;
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(220, Math.min(rect.width, rect.height));
      const cx = size * 0.5;
      const cy = size * 0.5;
      const R = size * 0.31;

      const {
        status: st,
        severity: sev,
        quorumVotes: votes,
        pouring: isPouring,
      } = propsRef.current;

      ctx.clearRect(0, 0, size, size);

      // 1. Dark Tenmoku Bowl Depression & Warm Burnt-Amber Rim Glow
      const bowlGrad = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, size * 0.49);
      bowlGrad.addColorStop(0, "rgba(18, 22, 28, 0.72)");
      bowlGrad.addColorStop(0.65, "rgba(42, 32, 24, 0.42)");
      bowlGrad.addColorStop(0.88, isPouring ? "rgba(218, 146, 54, 0.34)" : "rgba(146, 92, 42, 0.18)");
      bowlGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bowlGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
      ctx.fill();

      // Compute the 5 validator crucible node coordinates (organic pentagon)
      const nodes: Array<{ x: number; y: number; active: boolean }> = [];
      for (let i = 0; i < 5; i++) {
        const baseAngle = -Math.PI * 0.5 + (i / 5) * Math.PI * 2;
        const wobble = Math.sin(time * (isPouring ? 3.2 : 0.9) + i * 1.3) * (isPouring ? 3.2 : 1.3);
        const nr = R + wobble;
        nodes.push({
          x: cx + Math.cos(baseAngle) * nr,
          y: cy + Math.sin(baseAngle) * nr,
          active: isPouring ? true : i < votes,
        });
      }

      const isMoltenFilled = isPouring || st === "REPAIRED";
      const isRejected = !isPouring && st === "REJECTED";
      const channelWidth =
        sev === "CRITICAL" || isPouring
          ? 12
          : sev === "HIGH"
            ? 9.5
            : sev === "LOW"
              ? 7
              : 8.5;

      // 2. Curved Molten Channels Connecting the 5 Nodes + Feeder Vein to Right Spine
      const drawRingChannels = (stroke: string | CanvasGradient, width: number, offsetX = 0, offsetY = 0) => {
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = nodes[i];
          const b = nodes[(i + 1) % 5];
          const midX = (a.x + b.x) * 0.5 + (cx - (a.x + b.x) * 0.5) * 0.12;
          const midY = (a.y + b.y) * 0.5 + (cy - (a.y + b.y) * 0.5) * 0.12;
          if (i === 0) ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(midX, midY, b.x, b.y);
        }
        ctx.closePath();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();

        // Feeder vein reaching out to the right toward the central vertical fracture
        ctx.beginPath();
        ctx.moveTo(nodes[1].x, nodes[1].y);
        ctx.quadraticCurveTo(
          (nodes[1].x + size) * 0.5,
          nodes[1].y - 10,
          size - 4,
          cy - 6
        );
        ctx.stroke();
        ctx.restore();
      };

      // Recessed carved ceramic channel groove
      drawRingChannels("rgba(8, 6, 5, 0.88)", channelWidth + 6);
      drawRingChannels("rgba(255, 240, 200, 0.16)", channelWidth + 2, 1, 1);

      if (isMoltenFilled) {
        const ringGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        ringGrad.addColorStop(0, "#9c6d20");
        ringGrad.addColorStop(0.32, "#e8bd5a");
        ringGrad.addColorStop(0.55, "#fff1be");
        ringGrad.addColorStop(0.78, "#d49c38");
        ringGrad.addColorStop(1, "#8d5d1a");

        if (isPouring) {
          drawRingChannels("rgba(255, 212, 108, 0.34)", channelWidth * 2.4);
        }
        drawRingChannels(ringGrad, channelWidth);
        drawRingChannels("rgba(255, 252, 232, 0.72)", Math.max(2, channelWidth * 0.28), -1.2, -1.2);
      } else if (isRejected) {
        drawRingChannels("rgba(138, 56, 48, 0.65)", channelWidth * 0.75);
      } else {
        // OPEN state: faint ember waiting in dark ceramic channel
        drawRingChannels("rgba(164, 122, 56, 0.35)", channelWidth * 0.55);
      }

      // 3. Draw the 5 Sculpted Molten Gold Validator Beads
      nodes.forEach((n, idx) => {
        const pulse = isPouring ? 1 + Math.sin(time * 6 + idx * 1.2) * 0.16 : 1 + Math.sin(time * 1.8 + idx) * 0.04;
        const beadR = (n.active || isPouring ? 15.5 : 12.5) * pulse;

        // Carved dark socket shadow
        ctx.beginPath();
        ctx.arc(n.x + 1.5, n.y + 2.5, beadR + 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
        ctx.fill();

        const bg = ctx.createRadialGradient(
          n.x - beadR * 0.34,
          n.y - beadR * 0.34,
          beadR * 0.08,
          n.x,
          n.y,
          beadR
        );

        if (isPouring || (st === "REPAIRED" && n.active)) {
          bg.addColorStop(0, "#fffbe8");
          bg.addColorStop(0.38, "#f6d274");
          bg.addColorStop(0.76, "#bd862a");
          bg.addColorStop(1, "#6b4712");
        } else if (isRejected) {
          bg.addColorStop(0, "#c8786a");
          bg.addColorStop(0.55, "#74342c");
          bg.addColorStop(1, "#2a1210");
        } else {
          // Unfilled / dormant dark stoneware socket with faint brass rim
          bg.addColorStop(0, "#50463b");
          bg.addColorStop(0.65, "#28221c");
          bg.addColorStop(1, "#120f0c");
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, beadR, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();

        // Crisp liquid specular glint on each gold bead
        if (isPouring || (st === "REPAIRED" && n.active)) {
          ctx.beginPath();
          ctx.ellipse(
            n.x - beadR * 0.32,
            n.y - beadR * 0.32,
            beadR * 0.28,
            beadR * 0.16,
            -0.65,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = "rgba(255, 254, 245, 0.85)";
          ctx.fill();
        }
      });

      // 4. Orbiting molten gold spark when GenVM consensus is actively running
      if (isPouring) {
        const sparkPos = (time * 1.45) % 5;
        const idxA = Math.floor(sparkPos);
        const idxB = (idxA + 1) % 5;
        const frac = sparkPos - idxA;
        const sx = lerp(nodes[idxA].x, nodes[idxB].x, frac);
        const sy = lerp(nodes[idxA].y, nodes[idxB].y, frac);

        const sparkGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 22);
        sparkGlow.addColorStop(0, "rgba(255, 254, 232, 0.98)");
        sparkGlow.addColorStop(0.45, "rgba(255, 206, 86, 0.65)");
        sparkGlow.addColorStop(1, "rgba(255, 206, 86, 0)");
        ctx.fillStyle = sparkGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="relative flex aspect-square w-full max-w-[300px] items-center justify-center">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="font-mono text-[9.5px] tracking-[0.2em] text-[#d6be8a]/75">
          {pouring ? "POURING" : "QUORUM"}
        </div>
        <div className="mt-0.5 font-serif text-2xl font-semibold text-[#f8e6ba]">
          {pouring ? "5/5" : `${quorumVotes}/5`}
        </div>
        <div className="font-mono text-[9px] tracking-[0.16em] text-[#c4a76e]/70">
          {confidenceScore > 0 ? `${confidenceScore}% CONF` : "STANDBY"}
        </div>
      </div>
    </div>
  );
};
