import React from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Shield,
  Wallet,
  X,
} from "lucide-react";
import { formatShortAddress, KINTSUGI_NETWORK } from "../../config/kintsugi";
import type { KintsugiDict } from "../../i18n/dictionary";
import type { DiscoveredWallet } from "../../hooks/useMultiWallet";

interface VermilionSealDrawerProps {
  open: boolean;
  scrollProgress: number;
  t: KintsugiDict;
  wallets: DiscoveredWallet[];
  activeWallet: DiscoveredWallet | null;
  account: string | null;
  isCorrectNetwork: boolean;
  connecting: boolean;
  walletError: string | null;
  onClose: () => void;
  onConnect: (wallet: DiscoveredWallet) => Promise<boolean>;
  onDisconnect: () => void;
  onSwitchNetwork: () => Promise<boolean>;
}

/**
 * Diegetic side-sliding porcelain/urushi lacquer compartment opened by pressing
 * the carved vermilion chop seal (契). Adapts seamlessly to current kiln depth.
 */
export const VermilionSealDrawer: React.FC<VermilionSealDrawerProps> = ({
  open,
  scrollProgress,
  t,
  wallets,
  activeWallet,
  account,
  isCorrectNetwork,
  connecting,
  walletError,
  onClose,
  onConnect,
  onDisconnect,
  onSwitchNetwork,
}) => {
  if (!open) return null;

  const isLightCeladon = scrollProgress < 0.44;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex justify-end transition-colors ${
        isLightCeladon
          ? "bg-[#1a1814]/25 backdrop-blur-[5px]"
          : "bg-[#050403]/70 backdrop-blur-[6px]"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex h-full w-[380px] max-w-[92vw] flex-col border-l p-6 shadow-[-28px_0_72px_rgba(14,10,6,0.52)] backdrop-blur-2xl ${
          isLightCeladon
            ? "border-[#8c6e38]/25 bg-[#f2f3ee]/94 text-[#1e1d1a]"
            : "border-[#d8b468]/25 bg-[#12100d]/95 text-[#efe5cf]"
        }`}
      >
        {/* Chop Seal Header */}
        <div
          className={`flex items-start justify-between border-b pb-4 ${
            isLightCeladon ? "border-[#8c6e38]/20" : "border-[#d8b468]/18"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border-2 border-[#b6362b] bg-[#b6362b]/10 font-serif text-lg font-bold text-[#b6362b]">
              契
            </div>
            <div>
              <div className="font-mono text-[10.5px] font-bold tracking-[0.18em] text-[#b6362b]">
                {t.sealDrawerTitle}
              </div>
              <p className="mt-0.5 font-mono text-[10px] opacity-65">
                {t.sealDrawerSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`border p-1.5 transition ${
              isLightCeladon
                ? "border-[#2c2924]/15 text-[#2c2924]/60 hover:border-[#b6362b] hover:text-[#1e1d1a]"
                : "border-[#d8b468]/20 text-[#cbb484]/70 hover:border-[#e6c478] hover:text-white"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Imprinted Seal */}
        {account && activeWallet && (
          <div
            className={`mt-4 border p-4 ${
              isLightCeladon
                ? "border-[#b6362b]/35 bg-[#b6362b]/[0.06]"
                : "border-[#d8b468]/35 bg-[#d8b468]/[0.08]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {activeWallet.info.icon ? (
                  <img
                    src={activeWallet.info.icon}
                    alt={activeWallet.info.name}
                    className="h-6 w-6 rounded-sm"
                  />
                ) : (
                  <Wallet className="h-5 w-5 text-[#c89a40]" />
                )}
                <div>
                  <div className="text-xs font-semibold">
                    {activeWallet.info.name}
                  </div>
                  <div className="font-mono text-[11px] opacity-80">
                    {formatShortAddress(account)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onDisconnect}
                className="border border-current/25 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider opacity-80 transition hover:border-[#b6362b] hover:text-[#b6362b] hover:opacity-100"
              >
                {t.disconnect}
              </button>
            </div>

            {!isCorrectNetwork && (
              <button
                type="button"
                onClick={() => void onSwitchNetwork()}
                className="mt-3 flex w-full items-center justify-center gap-1.5 border border-amber-600/50 bg-amber-500/15 py-2 font-mono text-[10.5px] font-semibold text-amber-600 transition hover:bg-amber-500/25"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>{t.switchStudioNet}</span>
              </button>
            )}
          </div>
        )}

        {/* Discovered EIP-6963 Wallets */}
        <div className="kintsugi-scroll mt-5 flex-1 space-y-2.5 overflow-y-auto">
          <div className="font-mono text-[10px] font-semibold tracking-[0.18em] opacity-55">
            {t.detectedWallets} [{wallets.length}]
          </div>

          {wallets.length === 0 ? (
            <div
              className={`border p-4 text-xs leading-relaxed ${
                isLightCeladon
                  ? "border-[#2c2924]/15 bg-white/60 text-[#2c2924]/75"
                  : "border-[#d8b468]/15 bg-white/[0.03] text-[#cbb894]/75"
              }`}
            >
              {t.noWalletMsg}
            </div>
          ) : (
            wallets.map((w) => {
              const isActive =
                activeWallet?.info.rdns === w.info.rdns && Boolean(account);
              return (
                <button
                  key={w.info.uuid}
                  type="button"
                  disabled={connecting}
                  onClick={async () => {
                    const ok = await onConnect(w);
                    if (ok) onClose();
                  }}
                  className={`flex w-full items-center justify-between border px-3.5 py-3 text-left transition disabled:opacity-50 ${
                    isLightCeladon
                      ? "border-[#8c6e38]/20 bg-white/75 hover:border-[#b6362b]/55 hover:bg-white"
                      : "border-[#d8b468]/20 bg-white/[0.03] hover:border-[#e6c478]/60 hover:bg-[#d8b468]/[0.08]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {w.info.icon ? (
                      <img
                        src={w.info.icon}
                        alt={w.info.name}
                        className="h-7 w-7 rounded-sm"
                      />
                    ) : (
                      <div className="flex h-7 w-7 items-center justify-center border border-[#c89a40]/45 bg-[#c89a40]/10 text-[#c89a40]">
                        <Wallet className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-semibold">{w.info.name}</div>
                      <div className="font-mono text-[9.5px] opacity-55">
                        CHAIN {KINTSUGI_NETWORK.chainId} // EIP-6963
                      </div>
                    </div>
                  </div>

                  {isActive ? (
                    <Check className="h-4 w-4 text-[#b6362b]" />
                  ) : connecting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#c89a40]" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {walletError && (
          <div className="mt-3 border border-rose-500/45 bg-rose-500/10 px-3 py-2 font-mono text-[10.5px] text-rose-500">
            {walletError}
          </div>
        )}

        <div
          className={`mt-4 flex items-center gap-2 border-t pt-3 font-mono text-[10px] opacity-65 ${
            isLightCeladon ? "border-[#8c6e38]/20" : "border-[#d8b468]/18"
          }`}
        >
          <Shield className="h-3.5 w-3.5 text-[#c89a40]" />
          <span>{t.gaslessHint}</span>
        </div>
      </div>
    </div>
  );
};
