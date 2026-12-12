import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import {
  computeDisbursedGen,
  formatGenTotal,
  formatShortAddress,
  parseNumericGen,
  type BountyFracture,
  type KilnStats,
} from "../../config/kintsugi";
import type { KintsugiDict, Locale } from "../../i18n/dictionary";
import type {
  OpenFracturePayload,
  TxFeedbackState,
} from "../../hooks/useKintsugiChain";
import { MoltenCrucibleRing } from "../kiln/MoltenCrucibleRing";
import { BrassPullLever } from "../kiln/BrassPullLever";
import { KintsugiShardCluster } from "../ceramic/KintsugiShardCluster";

interface KintsugiActsProps {
  fractures: BountyFracture[];
  selectedFracture: BountyFracture | null;
  stats: KilnStats;
  rpcStatus: "syncing" | "live" | "sandbox" | "offline";
  isSandboxMode: boolean;
  account: string | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  pouringId: string | null;
  txFeedback: TxFeedbackState;
  locale: Locale;
  t: KintsugiDict;
  onSelectFracture: (id: string, jumpToKiln?: boolean) => void;
  onJumpToStage: (stageId: string) => void;
  onOpenSealDrawer: () => void;
  onArbitrateFracture: (id: string) => void;
  onOpenFracture: (payload: OpenFracturePayload) => Promise<void>;
  onResetTx: () => void;
}

export const KintsugiActs: React.FC<KintsugiActsProps> = ({
  fractures,
  selectedFracture,
  stats,
  rpcStatus,
  isSandboxMode,
  account,
  isConnected,
  isCorrectNetwork,
  pouringId,
  txFeedback,
  t,
  onSelectFracture,
  onJumpToStage,
  onOpenSealDrawer,
  onArbitrateFracture,
  onOpenFracture,
  onResetTx,
}) => {
  // Stage 4 Obsidian Urushi Form State
  const [title, setTitle] = useState("");
  const [repoName, setRepoName] = useState("genlayer-labs/escrow-core");
  const [researcher, setResearcher] = useState(
    "0x7cA920E14F8b39D0219cA45B7e41B"
  );
  const [escrowAmount, setEscrowAmount] = useState("150,000 GEN");
  const [issueUrl, setIssueUrl] = useState(
    "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md"
  );
  const [prUrl, setPrUrl] = useState(
    "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/README.md"
  );
  const [severityRubric, setSeverityRubric] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const totalEscrowGen = useMemo(
    () => fractures.reduce((sum, f) => sum + parseNumericGen(f.escrow_amount), 0),
    [fractures]
  );

  const totalDisbursedGen = useMemo(
    () => fractures.reduce((sum, f) => sum + computeDisbursedGen(f), 0),
    [fractures]
  );

  const isSelectedPouring = Boolean(
    selectedFracture && pouringId === selectedFracture.fracture_id
  );

  const openBusy =
    txFeedback.action === "open" &&
    txFeedback.phase !== "IDLE" &&
    txFeedback.phase !== "FINALIZED" &&
    txFeedback.phase !== "FAILED";

  const getTxMessage = () => {
    if (txFeedback.phase === "SWITCHING_NETWORK") return t.txSwitching;
    if (txFeedback.phase === "AWAITING_SIGNATURE") return t.txSign;
    if (txFeedback.phase === "SUBMITTED") return t.txSubmitted;
    if (txFeedback.phase === "INSPECTING_DIFF") return t.txInspecting;
    if (txFeedback.phase === "POURING_GOLD") return t.txPouring;
    if (txFeedback.phase === "FINALIZED") return t.txFinalized;
    return txFeedback.error || t.txFailed;
  };

  const handleOpenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (
      !title.trim() ||
      !repoName.trim() ||
      !researcher.trim() ||
      !escrowAmount.trim() ||
      !severityRubric.trim()
    ) {
      setFormError(
        "Complete vulnerability title, repository, recipient, escrow deposit, and severity rubric."
      );
      return;
    }
    if (
      !issueUrl.trim().startsWith("https://") ||
      !prUrl.trim().startsWith("https://")
    ) {
      setFormError("Both Issue URL and Fix PR URL must start with https://");
      return;
    }
    await onOpenFracture({
      title,
      repoName,
      researcher,
      escrowAmount,
      issueUrl,
      prUrl,
      severityRubric,
    });
    setTitle("");
    setSeverityRubric("");
  };

  const renderSeverityHeader = (item: BountyFracture): string => {
    if (item.status === "OPEN") {
      return `${t.openUnratedTag} // ${item.fracture_id}`;
    }
    if (item.status === "REJECTED") {
      return `REJECTED 0% // ${item.fracture_id}`;
    }
    const pct = Math.round(item.payout_bps / 100);
    return `${item.severity} ${pct}% // ${item.fracture_id}`;
  };

  return (
    <main className="relative z-10 w-full pr-12 sm:pr-20">
      {/* =========================================================================
          STAGE 01 · 0°C // MOON-WHITE CELADON PORCELAIN SURFACE
         ========================================================================= */}
      <section
        id="stage-surface"
        className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col justify-between px-6 py-10 sm:px-14 sm:py-14"
      >
        {/* Centered Monumental Editorial Serif Title */}
        <header className="text-center">
          <h1 className="font-serif text-5xl font-medium tracking-[0.16em] text-[#1c201d] sm:text-[84px] sm:leading-[1.02]">
            KINTSUGI
          </h1>
          <p className="mt-3 font-mono text-[10.5px] font-medium tracking-[0.2em] text-[#2d3430]/80 sm:text-xs">
            {t.brandSub}
          </p>
        </header>

        {/* Left Bare Escrow Metrics + Center Golden Crack Space + Right Carved Vermilion Chop Seal (契) */}
        <div className="my-12 grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          {/* Bare Museum Ledger Metrics — Zero SaaS Cards */}
          <div className="space-y-5 font-mono md:col-span-4">
            <div>
              <div className="text-[10.5px] tracking-[0.16em] text-[#353d38]/75">
                {t.metricEscrow}
              </div>
              <div className="mt-0.5 text-xl font-bold tracking-[0.04em] text-[#161a18] sm:text-2xl">
                {formatGenTotal(totalEscrowGen)}
              </div>
            </div>

            <div>
              <div className="text-[10.5px] tracking-[0.16em] text-[#353d38]/75">
                {t.metricRepaired}
              </div>
              <div className="mt-0.5 text-xl font-bold text-[#161a18] sm:text-2xl">
                {stats.repaired_count}
              </div>
            </div>

            <div>
              <div className="text-[10.5px] tracking-[0.16em] text-[#353d38]/75">
                {t.metricOpen}
              </div>
              <div className="mt-0.5 text-xl font-bold text-[#161a18] sm:text-2xl">
                {stats.open_count}
              </div>
            </div>

            <div className="inline-flex items-center gap-2 pt-2 text-[10px] tracking-[0.16em] text-[#454d48]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  rpcStatus === "live"
                    ? "bg-emerald-600"
                    : "bg-[#c89638]"
                }`}
              />
              <span>
                {rpcStatus === "live"
                  ? t.chainLive
                  : rpcStatus === "sandbox"
                    ? t.chainSandbox
                    : t.chainSyncing}
              </span>
            </div>
          </div>

          {/* Open Center Breathing Space for the Sculpted 24K Molten Gold Spine */}
          <div className="hidden md:col-span-4 md:block" />

          {/* Right Diegetic Carved Vermilion Red Ceramic Chop Seal (Wallet Authenticator) */}
          <div className="flex flex-col items-start md:col-span-4 md:items-end">
            <button
              type="button"
              onClick={onOpenSealDrawer}
              className="group flex flex-col items-center focus:outline-none"
            >
              <div className="kintsugi-chop-seal flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
                <span
                  style={{ fontFamily: '"Noto Serif SC", Georgia, serif' }}
                  className="select-none text-6xl font-bold leading-none text-[#b6362b] sm:text-7xl"
                >
                  契
                </span>
                {account && (
                  <span
                    className={`absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#eaeeeb] ${
                      isCorrectNetwork ? "bg-emerald-600" : "bg-amber-500"
                    }`}
                  />
                )}
              </div>

              <div className="mt-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#282b29] transition group-hover:text-[#b6362b]">
                {account
                  ? `${t.sealConnected} · ${formatShortAddress(account)}`
                  : t.sealConnect}
              </div>
              <div className="mt-0.5 font-mono text-[9.5px] text-[#4a524d]/75">
                {account && !isCorrectNetwork ? t.switchStudioNet : t.sealSub}
              </div>
            </button>
          </div>
        </div>

        {/* Minimal Scroll Descent Prompt */}
        <div className="flex items-center justify-center pb-2">
          <button
            type="button"
            onClick={() => onJumpToStage("stage-seam")}
            className="group inline-flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.2em] text-[#2d3430]/75 transition hover:text-[#9c6d20]"
          >
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
            <span>{t.scrollHint}</span>
          </button>
        </div>
      </section>

      {/* =========================================================================
          STAGE 02 · 1180°C // MISTY CELADON STONE & WASHI PR DIFF SEAMS
         ========================================================================= */}
      <section
        id="stage-seam"
        className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col justify-center px-6 py-24 sm:px-14"
      >
        <div className="mb-14 text-center">
          <div className="font-mono text-[10px] font-semibold tracking-[0.24em] text-[#2b3432]/75">
            1180°C // SURFACE SEAM INSPECTION
          </div>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-[0.12em] text-[#1a2220] sm:text-4xl">
            {t.seamTitle}
          </h2>
          <p className="mt-2 font-mono text-[10.5px] tracking-[0.16em] text-[#263230]/80">
            {t.seamSub}
          </p>
        </div>

        {/* Staggered Organic Left-Right Fractures Flanking the Central 24K Gold River */}
        <div className="space-y-12">
          {fractures.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            const isSelected = selectedFracture?.fracture_id === item.fracture_id;
            const diffLines = item.diff_excerpt
              .split("\n")
              .filter((l) => l.trim().length > 0)
              .slice(0, 5);

            return (
              <div
                key={item.fracture_id}
                className={`grid grid-cols-1 items-center gap-4 md:grid-cols-12`}
              >
                <div
                  className={
                    isLeft
                      ? "md:col-span-5 md:col-start-1"
                      : "md:col-span-5 md:col-start-8"
                  }
                >
                  {/* Bare Engraved Ceramic Fracture Heading */}
                  <div className="mb-2.5 flex items-baseline justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold tracking-[0.12em] text-[#171e1c]">
                        {renderSeverityHeader(item)}
                      </div>
                      <div className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#2a3431]/85">
                        {item.title}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] font-semibold text-[#5e4618]">
                      {item.escrow_amount}
                    </span>
                  </div>

                  {/* Torn Translucent Washi Rice-Paper PR Diff Slip */}
                  <article
                    onClick={() => onSelectFracture(item.fracture_id, true)}
                    className={`washi-diff-slip cursor-pointer px-5 py-4 transition duration-300 hover:-translate-y-1 ${
                      isSelected ? "washi-diff-slip-active" : ""
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-[#2c3430]/12 pb-1.5 font-mono text-[9.5px] text-[#3b4642]/75">
                      <span className="truncate">{item.repo_name}</span>
                      <a
                        href={item.pr_url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={item.pr_url}
                        className="ml-2 inline-flex items-center gap-1 text-[#6e5220] hover:text-[#1b2220]"
                      >
                        <span>PR</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    {/* Crisp Line-Numbered Diff Preview */}
                    <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
                      {diffLines.map((line, lIdx) => {
                        const isAdd = line.trim().startsWith("+");
                        const isDel = line.trim().startsWith("-");
                        return (
                          <div
                            key={lIdx}
                            className={`flex gap-2.5 px-1.5 py-0.5 ${
                              isAdd
                                ? "bg-emerald-700/12 text-emerald-950"
                                : isDel
                                  ? "bg-rose-700/12 text-rose-950"
                                  : "text-[#2c3430]"
                            }`}
                          >
                            <span className="w-3 shrink-0 select-none text-right opacity-45">
                              {lIdx + 1}
                            </span>
                            <span className="break-all">{line}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#2c3430]/12 pt-2 font-mono text-[9.5px]">
                      <span className="text-[#4a5450]">
                        {formatShortAddress(item.researcher)}
                      </span>
                      <span
                        className={`font-semibold tracking-[0.14em] ${
                          isSelected ? "text-[#9c6b1c]" : "text-[#2a3431]/75"
                        }`}
                      >
                        {isSelected ? t.selectedForKiln : t.selectToArbitrate} →
                      </span>
                    </div>
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          STAGE 03 · 1250°C // YOHEN TENMOKU KILN ARBITRATION BENCH
         ========================================================================= */}
      <section
        id="stage-kiln"
        className="mx-auto flex min-h-screen w-full max-w-[1240px] flex-col justify-center px-6 py-24 sm:px-14"
      >
        <div className="mb-8 text-center">
          <div className="font-mono text-[10px] font-semibold tracking-[0.24em] text-[#d8b468]/80">
            1250°C // YOHEN TENMOKU CRUCIBLE
          </div>
          <h2 className="mt-2 font-serif text-2xl font-medium tracking-[0.12em] text-[#f5ecd8] sm:text-4xl">
            {t.kilnHeading}
          </h2>
          <p className="mt-2 font-mono text-[10.5px] tracking-[0.16em] text-[#c6b492]/75">
            {t.kilnSub}
          </p>
        </div>

        {/* Bare Minimal Fracture Selector Line Above Crucible */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-3 font-mono text-[10.5px]">
          {fractures.map((f) => {
            const active = selectedFracture?.fracture_id === f.fracture_id;
            return (
              <button
                key={f.fracture_id}
                type="button"
                onClick={() => onSelectFracture(f.fracture_id, false)}
                className={`border-b pb-1 tracking-[0.14em] transition ${
                  active
                    ? "border-[#f0cb78] font-bold text-[#fff3d1]"
                    : "border-transparent text-[#b8a686]/70 hover:border-[#d8b468]/40 hover:text-[#ead8b4]"
                }`}
              >
                {f.fracture_id} · {f.status === "OPEN" ? "OPEN" : f.severity}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Sculptural Kiln Stage: Left 5-Node Molten Gold Ring + Right Brass Lever & Ruling */}
        {selectedFracture && (
          <div className="mx-auto grid w-full max-w-[1020px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* LEFT: 5-Node Optimistic Democracy Molten Gold Crucible */}
            <div className="flex flex-col items-center lg:col-span-6">
              <MoltenCrucibleRing
                status={selectedFracture.status}
                severity={selectedFracture.severity}
                quorumVotes={selectedFracture.quorum_votes}
                confidenceScore={selectedFracture.confidence_score}
                pouring={isSelectedPouring}
              />

              <div className="mt-3 text-center font-mono">
                <div className="text-xs font-semibold tracking-[0.14em] text-[#f4e4be]">
                  {selectedFracture.fracture_id} // {selectedFracture.title}
                </div>
                <div className="mt-1 flex items-center justify-center gap-3 text-[10px] text-[#bfa982]/80">
                  <a
                    href={selectedFracture.issue_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#f6d98c]"
                  >
                    <span>ISSUE</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span>·</span>
                  <a
                    href={selectedFracture.pr_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#f6d98c]"
                  >
                    <span>PR PATCH</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span>·</span>
                  <span>{selectedFracture.escrow_amount}</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Physical Brass Pull-Lever + Bare Engraved Kiln Consensus Readout */}
            <div className="space-y-8 lg:col-span-6">
              <BrassPullLever
                pouring={isSelectedPouring}
                repaired={selectedFracture.status === "REPAIRED"}
                needsWallet={!isSandboxMode && !isConnected}
                titleLabel={t.leverTitle}
                pullHint={t.leverPullHint}
                pouringLabel={t.leverPouring}
                connectLabel={t.leverConnectSeal}
                completeLabel={t.leverComplete}
                onPullLever={() =>
                  onArbitrateFracture(selectedFracture.fracture_id)
                }
                onOpenSeal={onOpenSealDrawer}
              />

              {/* Bare Engraved Consensus Verdict Telemetry (No Card Chrome) */}
              <div className="space-y-4 border-l border-[#d8b468]/30 pl-5 font-mono">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[10px] tracking-[0.16em] text-[#bfa982]/75">
                      {t.quorumLabel}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#f8ebd0]">
                      {selectedFracture.quorum_votes}/5
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] tracking-[0.16em] text-[#bfa982]/75">
                      {t.payoutLabel}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#f3cd6e]">
                      {Math.round(selectedFracture.payout_bps / 100)}% (
                      {formatGenTotal(computeDisbursedGen(selectedFracture))})
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] tracking-[0.16em] text-[#bfa982]/75">
                    {t.severityLabel}
                  </div>
                  <div
                    className={`mt-0.5 text-sm font-bold tracking-[0.12em] ${
                      selectedFracture.severity === "CRITICAL"
                        ? "text-[#ffdc7c]"
                        : selectedFracture.severity === "REJECTED"
                          ? "text-rose-400"
                          : "text-[#f2e2be]"
                    }`}
                  >
                    {t.severityLabels[selectedFracture.severity] ??
                      selectedFracture.severity}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] tracking-[0.16em] text-[#bfa982]/75">
                    {t.justificationLabel}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#e5d8bc]/90">
                    {selectedFracture.justification}
                  </p>
                </div>

                {/* Live StudioNet Transaction Lifecycle Telemetry */}
                {txFeedback.action === "arbitrate" &&
                  txFeedback.phase !== "IDLE" &&
                  txFeedback.targetFractureId === selectedFracture.fracture_id && (
                    <div
                      className={`flex items-center justify-between border px-3 py-2 text-[10.5px] ${
                        txFeedback.phase === "FAILED"
                          ? "border-rose-500/45 bg-rose-950/50 text-rose-200"
                          : txFeedback.phase === "FINALIZED"
                            ? "border-[#e6c478]/50 bg-[#d8b468]/15 text-[#fff2cc]"
                            : "border-[#d8b468]/35 bg-[#1b1610]/80 text-[#ecd49c]"
                      }`}
                    >
                      <span className="truncate">{getTxMessage()}</span>
                      {(txFeedback.phase === "FAILED" ||
                        txFeedback.phase === "FINALIZED") && (
                        <button type="button" onClick={onResetTx} className="ml-2">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================================
          STAGE 04 · OBSIDIAN URUSHI LACQUER // REPAIRED SHARDS & NEW FRACTURE SLATE
         ========================================================================= */}
      <section
        id="stage-urushi"
        className="mx-auto flex min-h-screen w-full max-w-[1160px] flex-col items-center justify-center px-6 py-24 sm:px-14"
      >
        {/* Golden-Repaired Celadon Shards Resting on Maki-e Gold-Dusted Obsidian Urushi */}
        <div className="mb-10 text-center">
          <div className="mb-3 font-mono text-[9.5px] tracking-[0.24em] text-[#c8ae74]/65">
            {t.urushiArtifactsLabel}
          </div>
          <KintsugiShardCluster
            repairedCount={stats.repaired_count}
            resolvedLabel={`${t.resolvedPrefix} ${formatGenTotal(
              totalDisbursedGen
            )} ${t.disbursedSuffix}`}
          />
        </div>

        {/* Recessed Obsidian Stoneware Slate to Carve a New Bug Bounty Fracture */}
        <form
          onSubmit={handleOpenSubmit}
          className="urushi-ceramic-slate w-full max-w-[720px] rounded-xl p-6 sm:p-8"
        >
          <div className="mb-5 text-center">
            <h3 className="font-serif text-xl font-medium tracking-[0.16em] text-[#f2e2be] sm:text-2xl">
              {t.openFractureTitle}
            </h3>
            {isSandboxMode && (
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#cbb588]/75">
                {t.sandboxNotice}
              </p>
            )}
          </div>

          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldTitle}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. ORACLE FLASH-LOAN BYPASS"
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-xs text-[#f8eed8] outline-none placeholder:text-[#7c705c] focus:border-[#e6c478]/70"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldRepo}
                </label>
                <input
                  type="text"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-xs text-[#f8eed8] outline-none focus:border-[#e6c478]/70"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldIssueUrl}
                </label>
                <input
                  type="url"
                  value={issueUrl}
                  onChange={(e) => setIssueUrl(e.target.value)}
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-[11px] text-[#f8eed8] outline-none focus:border-[#e6c478]/70"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldPrUrl}
                </label>
                <input
                  type="url"
                  value={prUrl}
                  onChange={(e) => setPrUrl(e.target.value)}
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-[11px] text-[#f8eed8] outline-none focus:border-[#e6c478]/70"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldEscrow}
                </label>
                <input
                  type="text"
                  value={escrowAmount}
                  onChange={(e) => setEscrowAmount(e.target.value)}
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-xs text-[#f3cd6e] outline-none focus:border-[#e6c478]/70"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                  {t.fieldResearcher}
                </label>
                <input
                  type="text"
                  value={researcher}
                  onChange={(e) => setResearcher(e.target.value)}
                  className="w-full rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-[11px] text-[#f8eed8] outline-none focus:border-[#e6c478]/70"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#bfa982]/75">
                {t.fieldRubric}
              </label>
              <textarea
                rows={2}
                value={severityRubric}
                onChange={(e) => setSeverityRubric(e.target.value)}
                placeholder="Define CRITICAL (100%), HIGH (60%), and LOW (20%) exploit criteria..."
                className="w-full resize-none rounded border border-[#d8b468]/22 bg-[#0c0a08]/85 px-3.5 py-2.5 font-mono text-xs text-[#f8eed8] outline-none placeholder:text-[#7c705c] focus:border-[#e6c478]/70"
              />
            </div>

            {(formError ||
              (txFeedback.action === "open" &&
                txFeedback.phase === "FAILED" &&
                txFeedback.error)) && (
              <div className="flex items-start gap-2 border border-rose-500/45 bg-rose-950/50 px-3 py-2 font-mono text-[10.5px] text-rose-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{formError || txFeedback.error}</span>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {isConnected || isSandboxMode ? (
              <button
                type="submit"
                disabled={openBusy}
                className="gold-foil-plate flex w-full items-center justify-center gap-2 rounded py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#1c1408] transition active:scale-[0.99] disabled:opacity-55"
              >
                {openBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.deployingFractureBtn}</span>
                  </>
                ) : (
                  <span>{t.deployFractureBtn}</span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSealDrawer}
                className="gold-foil-plate flex w-full items-center justify-center gap-2 rounded py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#1c1408]"
              >
                <span>{t.sealConnect}</span>
              </button>
            )}

            <div className="text-center font-mono text-[9.5px] tracking-[0.14em] text-[#9c8a68]/65">
              {t.gaslessHint}
            </div>
          </div>
        </form>
      </section>
    </main>
  );
};
