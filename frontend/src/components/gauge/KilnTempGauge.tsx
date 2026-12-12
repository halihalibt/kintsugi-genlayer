import React from "react";
import { RefreshCw, Volume2, VolumeX } from "lucide-react";
import { formatShortAddress, KILN_STAGES } from "../../config/kintsugi";
import type { KintsugiDict, Locale } from "../../i18n/dictionary";

interface KilnTempGaugeProps {
  scrollProgress: number; // 0..1
  activeStageIdx: number;
  rpcStatus: "syncing" | "live" | "sandbox" | "offline";
  account: string | null;
  isCorrectNetwork: boolean;
  audioEnabled: boolean;
  locale: Locale;
  t: KintsugiDict;
  onJumpToStage: (stageId: string) => void;
  onOpenSealDrawer: () => void;
  onToggleAudio: () => void;
  onToggleLocale: () => void;
  onRefreshChain: () => void;
}

/**
 * Diegetic right-edge antique brass kiln-temperature & seam vernier gauge
 * (0°C -> 1180°C -> 1250°C -> URUSHI). Replaces standard scrollbars and top navbars.
 */
export const KilnTempGauge: React.FC<KilnTempGaugeProps> = ({
  scrollProgress,
  activeStageIdx,
  rpcStatus,
  account,
  isCorrectNetwork,
  audioEnabled,
  locale,
  t,
  onJumpToStage,
  onOpenSealDrawer,
  onToggleAudio,
  onToggleLocale,
  onRefreshChain,
}) => {
  // Smoothly compute live kiln temperature readout matching scroll depth
  const currentTemp =
    scrollProgress < 0.78
      ? `${Math.round(scrollProgress * (1280 / 0.78))}°C`
      : "URUSHI";

  const isLightGlaze = scrollProgress < 0.44;
  const labelInk = isLightGlaze ? "text-[#2c2924]" : "text-[#e4cb90]";
  const mutedInk = isLightGlaze ? "text-[#2c2924]/55" : "text-[#c8ae74]/55";
  const tickColor = isLightGlaze ? "bg-[#7a6134]/45" : "bg-[#d6b268]/45";
  const microBtn = isLightGlaze
    ? "border-[#7a6134]/30 bg-[#f6f5f0]/75 text-[#2c261c] hover:border-[#b6362b]/60 hover:bg-white"
    : "border-[#d6b268]/30 bg-[#14110e]/75 text-[#ecd49c] hover:border-[#f0cb78]/70";

  const ticks = Array.from({ length: 44 }, (_, i) => i);

  return (
    <aside
      aria-label="Kiln Temperature and Seam Gauge"
      className="pointer-events-none fixed bottom-0 right-0 top-0 z-40 flex w-14 flex-col items-end justify-between py-5 pr-2.5 sm:w-20 sm:pr-4"
    >
      {/* Top Miniature Craft Controls welded onto the brass vernier rail */}
      <div className="pointer-events-auto flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={onOpenSealDrawer}
          title={account ? `${t.sealConnected} (${account})` : t.sealConnect}
          className={`flex items-center gap-1.5 border px-2 py-1 font-mono text-[9.5px] font-semibold tracking-wider backdrop-blur-md transition ${microBtn}`}
        >
          <span
            className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border text-[9px] font-bold leading-none ${
              account
                ? isCorrectNetwork
                  ? "border-[#b6362b] bg-[#b6362b] text-[#fff8f0]"
                  : "border-amber-500 bg-amber-500/20 text-amber-500"
                : "border-[#b6362b]/75 text-[#b6362b]"
            }`}
          >
            契
          </span>
          <span className="hidden sm:inline">
            {account ? formatShortAddress(account) : "SEAL"}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleLocale}
            className={`border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider backdrop-blur-md transition ${microBtn}`}
          >
            {locale === "en" ? "中文" : "EN"}
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            title={audioEnabled ? t.audioOn : t.audioOff}
            className={`border p-1 backdrop-blur-md transition ${microBtn}`}
          >
            {audioEnabled ? (
              <Volume2 className="h-3 w-3 text-[#d4a342]" />
            ) : (
              <VolumeX className="h-3 w-3 opacity-60" />
            )}
          </button>

          {rpcStatus !== "sandbox" && (
            <button
              type="button"
              onClick={onRefreshChain}
              title="Sync StudioNet"
              className={`border p-1 backdrop-blur-md transition ${microBtn}`}
            >
              <RefreshCw
                className={`h-3 w-3 ${rpcStatus === "syncing" ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Continuous Brass Kiln Vernier Rail */}
      <div className="pointer-events-auto relative my-4 flex flex-1 flex-col items-end justify-between py-2">
        {/* Hairline brass vertical bar */}
        <div
          className={`pointer-events-none absolute bottom-0 right-1 top-0 w-[1.5px] ${
            isLightGlaze
              ? "bg-gradient-to-b from-[#9c7d42]/50 via-[#b48f48]/65 to-[#8a6a2e]/50"
              : "bg-gradient-to-b from-[#d8b468]/55 via-[#f2d07c]/75 to-[#9c7834]/45"
          }`}
        />

        {/* Fine millimeter brass graduations */}
        <div className="pointer-events-none absolute bottom-1 right-1 top-1 flex flex-col justify-between">
          {ticks.map((idx) => (
            <span
              key={idx}
              className={`block h-[1px] ${tickColor} ${
                idx % 5 === 0 ? "w-3.5" : "w-1.5"
              }`}
            />
          ))}
        </div>

        {/* Physical Machined Brass Vernier Slider Thumb tracking scroll */}
        <div
          style={{ top: `${Math.max(3, Math.min(96, scrollProgress * 100))}%` }}
          className="pointer-events-none absolute right-0 z-20 flex -translate-y-1/2 items-center gap-1.5 transition-[top] duration-75"
        >
          <span
            className={`hidden border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-wider backdrop-blur-md sm:inline-block ${microBtn}`}
          >
            {currentTemp}
          </span>
          <span className="h-5 w-2 rounded-[2px] border border-[#fff2c8]/80 bg-gradient-to-b from-[#e8c67a] via-[#bc9142] to-[#8a6424] shadow-[0_2px_8px_rgba(0,0,0,0.45)]" />
        </div>

        {/* 4 Clickable Kiln Stage Markers */}
        {KILN_STAGES.map((st, idx) => {
          const isActive = idx === activeStageIdx;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onJumpToStage(st.id)}
              className={`group relative z-10 flex items-center gap-1.5 pr-4 font-mono text-[9.5px] tracking-[0.16em] transition ${
                isActive ? `${labelInk} font-bold` : `${mutedInk} hover:opacity-100`
              }`}
            >
              <span className="hidden opacity-0 transition group-hover:opacity-100 sm:inline">
                {locale === "zh" ? st.stageZh : st.stageEn}
              </span>
              <span>{st.tempLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Urushi Lacquer Mark */}
      <div className={`pointer-events-none font-mono text-[8.5px] tracking-[0.2em] ${mutedInk}`}>
        24K
      </div>
    </aside>
  );
};
