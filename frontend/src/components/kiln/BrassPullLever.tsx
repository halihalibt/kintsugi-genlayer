import React, { useRef, useState } from "react";
import { Loader2 } from "lucide-react";

interface BrassPullLeverProps {
  pouring: boolean;
  closed: boolean;
  needsWallet: boolean;
  titleLabel: string;
  pullHint: string;
  pouringLabel: string;
  connectLabel: string;
  completeLabel: string;
  onPullLever: () => void;
  onOpenSeal: () => void;
}

/**
 * Physical antique brass & lacquer kiln pull-lever (ARBITRATE & POUR GOLD // PULL TO SEAL).
 * Supports both tactile downward drag AND crisp single-click throw with spring reset.
 */
export const BrassPullLever: React.FC<BrassPullLeverProps> = ({
  pouring,
  closed,
  needsWallet,
  titleLabel,
  pullHint,
  pouringLabel,
  connectLabel,
  completeLabel,
  onPullLever,
  onOpenSeal,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pullRatio, setPullRatio] = useState(0); // 0 (top rest) -> 1 (pulled down)
  const startYRef = useRef(0);
  const movedRef = useRef(false);

  const computeRatio = (clientY: number): number => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const usable = Math.max(1, rect.height - 44);
    const localY = clientY - rect.top - 22;
    return Math.max(0, Math.min(1, localY / usable));
  };

  const triggerThrow = () => {
    if (closed || pouring) return;
    if (needsWallet) {
      onOpenSeal();
      return;
    }
    setPullRatio(1);
    onPullLever();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (closed || pouring) return;
    if (needsWallet) {
      onOpenSeal();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    movedRef.current = false;
    setDragging(true);
    setPullRatio(computeRatio(e.clientY));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || closed || pouring) return;
    if (Math.abs(e.clientY - startYRef.current) > 6) {
      movedRef.current = true;
    }
    setPullRatio(computeRatio(e.clientY));
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (closed || pouring) return;
    if (!movedRef.current) {
      // Single click throws the brass lever cleanly
      triggerThrow();
      return;
    }
    if (pullRatio >= 0.62) {
      setPullRatio(1);
      onPullLever();
    } else {
      setPullRatio(0);
    }
  };

  const activeRatio = pouring ? 1 : dragging ? pullRatio : 0;

  return (
    <div className="flex items-center gap-5">
      {/* Antique Machined Brass Plate & Recessed Vertical Lever Slot */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="button"
        tabIndex={closed || pouring ? -1 : 0}
        aria-disabled={closed || pouring}
        aria-label={titleLabel}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerThrow();
          }
        }}
        className={`brass-lever-housing relative flex h-44 w-20 shrink-0 select-none flex-col items-center justify-between rounded-md px-3 py-3 transition ${
          closed ? "cursor-not-allowed" : pouring
            ? "cursor-wait"
            : "cursor-grab active:cursor-grabbing hover:brightness-105"
        }`}
      >
        {/* Top & Bottom Slotted Brass Screws */}
        <span className="h-2.5 w-2.5 rounded-full border border-[#5a4118]/70 bg-gradient-to-br from-[#f2d692] to-[#866326] shadow-inner" />

        {/* Deep Dark Lacquer Lever Track */}
        <div className="brass-lever-slot relative my-1.5 flex-1 w-7 rounded-full">
          {/* Molten Gold Glow Channel Filling as Lever Moves Down */}
          <div
            style={{ height: `${Math.max(12, activeRatio * 100)}%` }}
            className={`pointer-events-none absolute left-1 right-1 top-1 rounded-full bg-gradient-to-b from-[#fff3c4]/75 via-[#e8b852]/55 to-transparent transition-[height] ${
              dragging ? "duration-0" : "duration-300"
            }`}
          />

          {/* Sculpted Solid Brass Toggle Knob */}
          <div
            style={{
              top: `calc(${activeRatio} * (100% - 42px))`,
            }}
            className={`pointer-events-none absolute -left-2.5 z-10 flex h-[42px] w-12 items-center justify-center rounded-full border border-[#fff5d4]/85 bg-gradient-to-b from-[#f8e2a4] via-[#c79a44] to-[#7d5a1c] shadow-[0_10px_20px_rgba(0,0,0,0.75)] transition-[top] ${
              dragging ? "duration-0" : "duration-300"
            }`}
          >
            {pouring ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#2c1d06]" />
            ) : (
              <span className="h-1.5 w-6 rounded-full bg-[#fffbe8]/65" />
            )}
          </div>
        </div>

        <span className="h-2.5 w-2.5 rounded-full border border-[#5a4118]/70 bg-gradient-to-br from-[#f2d692] to-[#866326] shadow-inner" />
      </div>

      {/* Engraved Bare Typography Beside Brass Lever */}
      <div className="space-y-1.5">
        <div className="font-mono text-xs font-semibold tracking-[0.16em] text-[#f5e4bc]">
          {titleLabel}
        </div>
        <button
          type="button"
          onClick={triggerThrow}
          disabled={closed || pouring}
          className="block text-left font-mono text-[11px] font-medium tracking-[0.16em] text-[#d8b468] underline decoration-[#d8b468]/45 underline-offset-4 transition hover:text-[#fff2cc] disabled:opacity-60"
        >
          {closed ? completeLabel : pouring ? pouringLabel : needsWallet ? connectLabel : pullHint}
        </button>
        <div className="font-mono text-[9.5px] tracking-[0.12em] text-[#a6926c]/75">
          {closed ? null : pouring ? "1250°C · TENMOKU KILN ACTIVE" : "DRAG DOWN OR CLICK LEVER"}
        </div>
      </div>
    </div>
  );
};
