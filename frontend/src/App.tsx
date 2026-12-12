import React, { useCallback, useEffect, useMemo, useState } from "react";
import { KILN_STAGES } from "./config/kintsugi";
import { DICTIONARY, type Locale } from "./i18n/dictionary";
import { kintsugiAudio } from "./utils/kintsugiAudio";
import { CeramicGlazeCanvas } from "./components/ceramic/CeramicGlazeCanvas";
import { KilnTempGauge } from "./components/gauge/KilnTempGauge";
import { VermilionSealDrawer } from "./components/seal/VermilionSealDrawer";
import { KintsugiActs } from "./components/acts/KintsugiActs";
import { useMultiWallet } from "./hooks/useMultiWallet";
import {
  useKintsugiChain,
  type OpenFracturePayload,
} from "./hooks/useKintsugiChain";

export function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sealDrawerOpen, setSealDrawerOpen] = useState(false);

  const t = DICTIONARY[locale];
  const wallet = useMultiWallet();
  const chain = useKintsugiChain({
    account: wallet.account,
    provider: wallet.provider,
    ensureStudioNet: wallet.ensureStudioNet,
  });

  // Track continuous vertical scroll ratio (0.0 at 0°C Celadon -> 1.0 at Obsidian Urushi)
  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(ratio);

      let bestIdx = 0;
      let bestDist = Infinity;
      const viewportMid = window.innerHeight * 0.45;
      KILN_STAGES.forEach((st, idx) => {
        const el = document.getElementById(st.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - viewportMid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveStageIdx(bestIdx);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  // Default focus on an OPEN fracture if available (ready to pour gold), else first CRITICAL repaired fracture
  useEffect(() => {
    if (chain.fractures.length === 0) {
      setSelectedId(null);
      return;
    }
    const exists = chain.fractures.some((f) => f.fracture_id === selectedId);
    if (!exists) {
      const openItem = chain.fractures.find((f) => f.status === "OPEN");
      setSelectedId(openItem?.fracture_id ?? chain.fractures[0].fracture_id);
    }
  }, [chain.fractures, selectedId]);

  const selectedFracture = useMemo(
    () =>
      chain.fractures.find((f) => f.fracture_id === selectedId) ??
      chain.fractures[0] ??
      null,
    [chain.fractures, selectedId]
  );

  const handleJumpToStage = useCallback((stageId: string) => {
    const el = document.getElementById(stageId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      const idx = KILN_STAGES.findIndex((s) => s.id === stageId);
      kintsugiAudio.playPorcelainTap(Math.max(0, idx));
    }
  }, []);

  const handleSelectFracture = useCallback(
    (id: string, jumpToKiln = false) => {
      setSelectedId(id);
      kintsugiAudio.playPorcelainTap(1);
      if (jumpToKiln) {
        handleJumpToStage("stage-kiln");
      }
    },
    [handleJumpToStage]
  );

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    kintsugiAudio.setEnabled(next);
  };

  const handleOpenFracture = async (payload: OpenFracturePayload) => {
    const createdId = await chain.openFracture(payload);
    if (createdId) {
      setSelectedId(createdId);
      handleJumpToStage("stage-seam");
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      {/* Fixed 60fps Scroll-Mutating Ceramic Glaze & 24K Liquid Gold Fracture Backdrop */}
      <CeramicGlazeCanvas
        scrollProgress={scrollProgress}
        pouring={Boolean(chain.pouringId)}
        focusStatus={selectedFracture?.status ?? "REPAIRED"}
        focusSeverity={selectedFracture?.severity ?? "CRITICAL"}
        pourSignal={chain.pourSignal}
      />

      {/* Right-Edge Antique Brass Kiln-Temperature & Seam Gauge (Zero Top Navbar) */}
      <KilnTempGauge
        scrollProgress={scrollProgress}
        activeStageIdx={activeStageIdx}
        rpcStatus={chain.rpcStatus}
        account={wallet.account}
        isCorrectNetwork={wallet.isCorrectNetwork}
        audioEnabled={audioEnabled}
        locale={locale}
        t={t}
        onJumpToStage={handleJumpToStage}
        onOpenSealDrawer={() => setSealDrawerOpen(true)}
        onToggleAudio={handleToggleAudio}
        onToggleLocale={() => setLocale((l) => (l === "en" ? "zh" : "en"))}
        onRefreshChain={() => void chain.refreshFractures()}
      />

      {/* 4 Ceremonial Ceramic & Kiln Scrollytelling Stages */}
      <KintsugiActs
        fractures={chain.fractures}
        selectedFracture={selectedFracture}
        stats={chain.stats}
        rpcStatus={chain.rpcStatus}
        isSandboxMode={chain.isSandboxMode}
        account={wallet.account}
        isConnected={wallet.isConnected}
        isCorrectNetwork={wallet.isCorrectNetwork}
        pouringId={chain.pouringId}
        txFeedback={chain.txFeedback}
        locale={locale}
        t={t}
        onSelectFracture={handleSelectFracture}
        onJumpToStage={handleJumpToStage}
        onOpenSealDrawer={() => setSealDrawerOpen(true)}
        onArbitrateFracture={(id) => void chain.arbitrateFracture(id)}
        onOpenFracture={handleOpenFracture}
        onResetTx={chain.resetTxFeedback}
      />

      {/* Side-Sliding Vermilion Chop Seal (契) Wallet Drawer */}
      <VermilionSealDrawer
        open={sealDrawerOpen}
        scrollProgress={scrollProgress}
        t={t}
        wallets={wallet.wallets}
        activeWallet={wallet.activeWallet}
        account={wallet.account}
        isCorrectNetwork={wallet.isCorrectNetwork}
        connecting={wallet.connecting}
        walletError={wallet.walletError}
        onClose={() => {
          wallet.clearWalletError();
          setSealDrawerOpen(false);
        }}
        onConnect={wallet.connectWallet}
        onDisconnect={wallet.disconnectWallet}
        onSwitchNetwork={() => wallet.ensureStudioNet()}
      />
    </div>
  );
}

export default App;
