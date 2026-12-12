import { useCallback, useEffect, useRef, useState } from "react";
import archive from "../../../evidence/studionet.json";
import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionHashVariant } from "genlayer-js/types";
import {
  IS_KINTSUGI_LIVE,
  KINTSUGI_CONTRACT_ADDRESS,
  KINTSUGI_NETWORK,
  SANDBOX_FRACTURES,
  type BountyFracture,
  type FractureStatus,
  type KilnStats,
  type SeverityRating,
  type TxLifecyclePhase,
} from "../config/kintsugi";
import type { GoldPourSignal } from "../components/ceramic/CeramicGlazeCanvas";
import { kintsugiAudio } from "../utils/kintsugiAudio";
import type { EIP1193Provider } from "./useMultiWallet";

export interface OpenFracturePayload {
  title: string;
  repoName: string;
  researcher: string;
  escrowAmount: string;
  issueUrl: string;
  prUrl: string;
  severityRubric: string;
}

export interface TxFeedbackState {
  phase: TxLifecyclePhase;
  action: "open" | "arbitrate" | null;
  txHash: string | null;
  error: string | null;
  targetFractureId: string | null;
}

interface UseKintsugiChainParams {
  account: `0x${string}` | null;
  provider: EIP1193Provider | null;
  ensureStudioNet: () => Promise<boolean>;
}

function unwrapGenLayerValue(value: unknown): unknown {
  if (typeof value === "bigint") return Number(value);
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    value.forEach((v, k) => {
      obj[String(k)] = unwrapGenLayerValue(v);
    });
    return obj;
  }
  if (Array.isArray(value)) return value.map(unwrapGenLayerValue);
  if (value && typeof value === "object") {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      obj[k] = unwrapGenLayerValue(v);
    }
    return obj;
  }
  return value;
}

function toSafeStatus(raw: unknown): FractureStatus {
  const s = String(raw ?? "OPEN").toUpperCase();
  if (s === "REPAIRED" || s === "REJECTED") return s;
  return "OPEN";
}

function toSafeSeverity(raw: unknown): SeverityRating {
  const s = String(raw ?? "UNRATED").toUpperCase();
  if (s === "CRITICAL" || s === "HIGH" || s === "LOW" || s === "REJECTED") {
    return s;
  }
  return "UNRATED";
}

function normalizeFracture(raw: unknown): BountyFracture {
  const rec = (unwrapGenLayerValue(raw) ?? {}) as Record<string, unknown>;
  return {
    fracture_id: String(rec.fracture_id ?? ""),
    title: String(rec.title ?? ""),
    repo_name: String(rec.repo_name ?? ""),
    researcher: String(rec.researcher ?? ""),
    escrow_amount: String(rec.escrow_amount ?? "0 GEN"),
    issue_url: String(rec.issue_url ?? ""),
    pr_url: String(rec.pr_url ?? ""),
    severity_rubric: String(rec.severity_rubric ?? ""),
    status: toSafeStatus(rec.status),
    severity: toSafeSeverity(rec.severity),
    payout_bps: Number(rec.payout_bps ?? 0),
    confidence_score: Number(rec.confidence_score ?? 0),
    quorum_votes: Number(rec.quorum_votes ?? 0),
    diff_excerpt: String(rec.diff_excerpt ?? ""),
    justification: String(rec.justification ?? ""),
    source_status: String(rec.source_status ?? "PENDING"),
    submitter: String(rec.submitter ?? ""),
    last_arbiter: String(rec.last_arbiter ?? ""),
    audit_runs: Number(rec.audit_runs ?? 0),
  };
}

function computeStatsFromList(list: BountyFracture[]): KilnStats {
  return {
    total_fractures: list.length,
    repaired_count: list.filter((f) => f.status === "REPAIRED").length,
    open_count: list.filter((f) => f.status === "OPEN").length,
    rejected_count: list.filter((f) => f.status === "REJECTED").length,
    total_audits: list.reduce((sum, f) => sum + f.audit_runs, 0),
    critical_count: list.filter((f) => f.severity === "CRITICAL").length,
  };
}

function normalizeStats(raw: unknown, list: BountyFracture[]): KilnStats {
  const rec = (unwrapGenLayerValue(raw) ?? {}) as Record<string, unknown>;
  if (typeof rec.total_fractures === "number") {
    return {
      total_fractures: Number(rec.total_fractures ?? 0),
      repaired_count: Number(rec.repaired_count ?? 0),
      open_count: Number(rec.open_count ?? 0),
      rejected_count: Number(rec.rejected_count ?? 0),
      total_audits: Number(rec.total_audits ?? 0),
      critical_count: Number(rec.critical_count ?? 0),
    };
  }
  return computeStatsFromList(list);
}

function inspectReceiptExecution(receipt: unknown): {
  succeeded: true;
  resultName: string;
} | { succeeded: false; reason: string } {
  const rec = (unwrapGenLayerValue(receipt) ?? {}) as Record<string, unknown>;
  const consensus = rec.consensus_data as Record<string, unknown> | undefined;
  const leaderArr = Array.isArray(consensus?.leader_receipt)
    ? (consensus?.leader_receipt as Record<string, unknown>[])
    : [];
  const leader = leaderArr[0];

  const execResult = String(
    leader?.execution_result ?? rec.execution_result ?? ""
  ).toUpperCase();
  const resultName = String(rec.result_name ?? rec.resultName ?? "").toUpperCase();

  if (execResult === "ERROR" || execResult === "FAILED" || execResult === "REVERTED") {
    const detail =
      String(leader?.error ?? leader?.stderr ?? rec.error ?? "").trim() ||
      "Contract execution reverted during GenVM consensus.";
    return { succeeded: false, reason: detail };
  }

  if (
    resultName &&
    (resultName.includes("DISAGREE") || resultName.includes("UNDETERMINED"))
  ) {
    return {
      succeeded: false,
      reason: `Validators did not reach consensus (${resultName}).`,
    };
  }

  const lifecycle = rec.lifecycle as { state?: string } | undefined;
  if (lifecycle?.state !== "finalized" || execResult !== "SUCCESS" ||
      rec.txExecutionResultName !== "FINISHED_WITH_RETURN" || resultName !== "MAJORITY_AGREE") {
    return { succeeded: false, reason: String(rec.txExecutionResultName || execResult || "Execution unverified") };
  }
  return { succeeded: true, resultName };
}

function formatReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const match = raw.match(/(EXPECTED|EXTERNAL|TRANSIENT|LLM_ERROR):\s*([^\n}]+)/);
  if (match) return `${match[1]}: ${match[2].trim()}`;
  return raw.length > 220 ? `${raw.slice(0, 220)}...` : raw;
}

export function useKintsugiChain({
  account,
  provider,
  ensureStudioNet,
}: UseKintsugiChainParams) {
  const [fractures, setFractures] = useState<BountyFracture[]>(
    IS_KINTSUGI_LIVE ? [] : SANDBOX_FRACTURES
  );
  const [stats, setStats] = useState<KilnStats>(
    IS_KINTSUGI_LIVE
      ? {
          total_fractures: 0,
          repaired_count: 0,
          open_count: 0,
          rejected_count: 0,
          total_audits: 0,
          critical_count: 0,
        }
      : computeStatsFromList(SANDBOX_FRACTURES)
  );
  const [rpcStatus, setRpcStatus] = useState<
    "syncing" | "live" | "sandbox" | "offline"
  >(IS_KINTSUGI_LIVE ? "syncing" : "sandbox");

  const [pouringId, setPouringId] = useState<string | null>(null);
  const [pourSignal, setPourSignal] = useState<GoldPourSignal | null>(null);
  const [txFeedback, setTxFeedback] = useState<TxFeedbackState>({
    phase: "IDLE",
    action: null,
    txHash: null,
    error: null,
    targetFractureId: null,
  });

  const results = useRef(new Map<string, string>());
  const signalSeqRef = useRef<number>(1);
  const stageTimerRef = useRef<number | null>(null);

  const emitPourSignal = useCallback((kind: GoldPourSignal["kind"]) => {
    signalSeqRef.current += 1;
    setPourSignal({ kind, seq: signalSeqRef.current });
  }, []);

  const clearStageTimer = useCallback(() => {
    if (stageTimerRef.current !== null) {
      window.clearInterval(stageTimerRef.current);
      stageTimerRef.current = null;
    }
  }, []);

  const createReadOnlyClient = useCallback(() => {
    return createClient({
      chain: studionet,
      endpoint: KINTSUGI_NETWORK.rpcUrl,
    });
  }, []);

  const createWriteClient = useCallback(async () => {
    if (!account || !provider) {
      throw new Error("Press the vermilion 契 chop seal to connect a wallet first.");
    }
    const client = createClient({
      chain: studionet,
      endpoint: KINTSUGI_NETWORK.rpcUrl,
      account,
      ...({ provider } as Record<string, unknown>),
    });
    const initFn = (
      client as unknown as { initializeConsensusSmartContract?: () => Promise<void> }
    ).initializeConsensusSmartContract;
    if (typeof initFn === "function") {
      try {
        await initFn.call(client);
      } catch {
        // Proceed if already initialized
      }
    }
    return client;
  }, [account, provider]);

  const refreshFractures = useCallback(async (): Promise<BountyFracture[]> => {
    if (!IS_KINTSUGI_LIVE) {
      setRpcStatus("sandbox");
      return [];
    }
    setRpcStatus((prev) => (prev === "live" ? "live" : "syncing"));
    try {
      const client = createReadOnlyClient();
      const [rawList, rawStats] = await Promise.all([
        client.readContract({
          transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
          address: KINTSUGI_CONTRACT_ADDRESS,
          functionName: "list_fractures",
          args: [],
        }),
        client.readContract({
          transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
          address: KINTSUGI_CONTRACT_ADDRESS,
          functionName: "get_kiln_stats",
          args: [],
        }),
      ]);

      const listRaw = Array.isArray(rawList) ? rawList : [];
      const normalized = listRaw.map(normalizeFracture);
      for (const row of normalized) {
        if (row.status === "OPEN") continue;
        row.consensus = results.current.get(row.fracture_id);
        if (row.consensus || archive.address !== KINTSUGI_CONTRACT_ADDRESS) continue;
        const index = archive.finalizedState.findIndex((f) =>
          f.fracture_id === row.fracture_id && f.issue_url === row.issue_url &&
          f.status === row.status && f.severity === row.severity && f.audit_runs === 1);
        if (index < 0) continue;
        const review = archive.receipts.find((r) => r.action === "review" + index);
        if (review?.lifecycle.state === "finalized" && review.execution === "SUCCESS") {
          row.consensus = review.result_name;
        }
      }
      setFractures(normalized);
      setStats(normalizeStats(rawStats, normalized));
      setRpcStatus("live");
      return normalized;
    } catch {
      setRpcStatus("offline");
      return [];
    }
  }, [createReadOnlyClient]);

  useEffect(() => {
    if (!IS_KINTSUGI_LIVE) return;
    void refreshFractures();
    const poll = window.setInterval(() => {
      void refreshFractures();
    }, 30000);
    return () => {
      window.clearInterval(poll);
      clearStageTimer();
    };
  }, [refreshFractures, clearStageTimer]);

  const openFracture = useCallback(
    async (payload: OpenFracturePayload): Promise<string | null> => {
      if (!IS_KINTSUGI_LIVE) {
        const nextNum = 1046 + fractures.length;
        const newId = `PR-${nextNum}`;
        const formattedEscrow = payload.escrowAmount.toUpperCase().includes("GEN")
          ? payload.escrowAmount.trim()
          : `${payload.escrowAmount.trim()} GEN`;

        const item: BountyFracture = {
          fracture_id: newId,
          title: payload.title.trim().toUpperCase(),
          repo_name: payload.repoName.trim(),
          researcher: payload.researcher.trim(),
          escrow_amount: formattedEscrow,
          issue_url: payload.issueUrl.trim(),
          pr_url: payload.prUrl.trim(),
          severity_rubric: payload.severityRubric.trim(),
          status: "OPEN",
          severity: "UNRATED",
          payout_bps: 0,
          confidence_score: 0,
          quorum_votes: 0,
          diff_excerpt: `- // Unverified vulnerability path in ${payload.repoName.trim()}\n+ // Patch queued for gl.nondet.web.render inspection`,
          justification:
            "Fresh ceramic fracture carved into the celadon seam. Pull the brass kiln lever to initiate severity consensus.",
          source_status: "PENDING",
          submitter: account ?? "0x0667E16B3F356340fB40B8984f17496b5e552721",
          last_arbiter: "",
          audit_runs: 0,
        };
        const nextList = [...fractures, item];
        setFractures(nextList);
        setStats(computeStatsFromList(nextList));
        emitPourSignal("fracture");
        kintsugiAudio.playPorcelainTap(3);
        setTxFeedback({
          phase: "FINALIZED",
          action: "open",
          txHash: null,
          error: null,
          targetFractureId: newId,
        });
        return newId;
      }

      setTxFeedback({
        phase: "SWITCHING_NETWORK",
        action: "open",
        txHash: null,
        error: null,
        targetFractureId: null,
      });

      const okNet = await ensureStudioNet();
      if (!okNet) {
        setTxFeedback({
          phase: "FAILED",
          action: "open",
          txHash: null,
          error: "Chop seal wallet must be on GenLayer StudioNet (61999).",
          targetFractureId: null,
        });
        return null;
      }

      try {
        const client = await createWriteClient();
        setTxFeedback({
          phase: "AWAITING_SIGNATURE",
          action: "open",
          txHash: null,
          error: null,
          targetFractureId: null,
        });

        const { distribution, feeValue } = await client.estimateTransactionFees();
        const txHash = await client.writeContract({
          fees: { distribution, feeValue },
          address: KINTSUGI_CONTRACT_ADDRESS,
          functionName: "open_fracture",
          args: [
            payload.title.trim(),
            payload.repoName.trim(),
            payload.researcher.trim(),
            payload.escrowAmount.trim(),
            payload.issueUrl.trim(),
            payload.prUrl.trim(),
            payload.severityRubric.trim(),
          ],
          value: BigInt(0),
        });

        setTxFeedback({
          phase: "SUBMITTED",
          action: "open",
          txHash: String(txHash),
          error: null,
          targetFractureId: null,
        });

        const receipt = await client.waitForTransactionReceipt({
          hash: txHash,
          waitUntil: "finalized",
          retries: 120,
          interval: 2500,
        });

        const check = inspectReceiptExecution(receipt);
        if (!check.succeeded) {
          throw new Error(check.reason || "open_fracture reverted on-chain.");
        }

        const updated = await refreshFractures();
        const created = updated.filter((row) =>
          row.submitter.toLowerCase() === account?.toLowerCase() &&
          row.title === payload.title.trim() && row.repo_name === payload.repoName.trim() &&
          row.researcher === payload.researcher.trim() && row.escrow_amount === payload.escrowAmount.trim() &&
          row.issue_url === payload.issueUrl.trim() && row.pr_url === payload.prUrl.trim() &&
          row.severity_rubric === payload.severityRubric.trim() &&
          !fractures.some((old) => old.fracture_id === row.fracture_id));
        if (created.length !== 1) throw new Error("Finalized. Registration readback inconclusive.");
        const newestId = created[0].fracture_id;

        setTxFeedback({
          phase: "FINALIZED",
          action: "open",
          txHash: String(txHash),
          error: null,
          targetFractureId: newestId,
        });
        emitPourSignal("fracture");
        kintsugiAudio.playPorcelainTap(4);
        return newestId;
      } catch (err: unknown) {
        setTxFeedback((prev) => ({
          phase: "FAILED",
          action: "open",
          txHash: prev.txHash,
          error: formatReadableError(err),
          targetFractureId: null,
        }));
        return null;
      }
    },
    [fractures, account, emitPourSignal, ensureStudioNet, createWriteClient, refreshFractures]
  );

  const runArbitration = useCallback(
    async (fractureId: string): Promise<BountyFracture | null> => {
      const existing = fractures.find((f) => f.fracture_id === fractureId);
      if (existing?.status !== "OPEN") return null;
      clearStageTimer();

      if (!IS_KINTSUGI_LIVE) {

        setPouringId(fractureId);
        emitPourSignal("pour");
        kintsugiAudio.playBrassLeverClack();

        setTxFeedback({
          phase: "INSPECTING_DIFF",
          action: "arbitrate",
          txHash: null,
          error: null,
          targetFractureId: fractureId,
        });

        let step = 0;
        await new Promise<void>((resolve) => {
          stageTimerRef.current = window.setInterval(() => {
            step += 1;
            kintsugiAudio.playGoldPourStep(step);
            if (step === 2) {
              emitPourSignal("pour");
              setTxFeedback({
                phase: "POURING_GOLD",
                action: "arbitrate",
                txHash: null,
                error: null,
                targetFractureId: fractureId,
              });
            }
            if (step >= 4) {
              clearStageTimer();
              resolve();
            }
          }, 580);
        });

        const text = `${existing.title} ${existing.severity_rubric} ${existing.diff_excerpt}`.toLowerCase();
        let nextSeverity: SeverityRating = "HIGH";
        let nextBps = 6000;
        let nextStatus: FractureStatus = "REPAIRED";
        let nextConfidence = 93;
        let nextJust = "Simulated assessment. No on-chain decision.";

        if (text.includes("spam") || text.includes("invalid") || text.includes("typo")) {
          nextSeverity = "REJECTED";
          nextBps = 0;
          nextStatus = "REJECTED";
          nextConfidence = 95;
          nextJust = "Simulated assessment. No on-chain decision.";
        } else if (
          text.includes("re-entrancy") ||
          text.includes("replay") ||
          text.includes("drain") ||
          text.includes("timelock") ||
          text.includes("critical")
        ) {
          nextSeverity = "CRITICAL";
          nextBps = 10000;
          nextConfidence = 98;
          nextJust = "Simulated assessment. No on-chain decision.";
        } else if (
          text.includes("overflow") ||
          text.includes("leak") ||
          text.includes("low")
        ) {
          nextSeverity = "LOW";
          nextBps = 2000;
          nextConfidence = 89;
          nextJust = "Simulated assessment. No on-chain decision.";
        }

        const updated: BountyFracture = {
          ...existing,
          status: nextStatus,
          severity: nextSeverity,
          payout_bps: nextBps,
          confidence_score: nextConfidence,
          quorum_votes: 0,
          justification: nextJust,
          source_status: "REACHABLE",
          last_arbiter: account ?? "0x0667E16B3F356340fB40B8984f17496b5e552721",
          audit_runs: existing.audit_runs + 1,
        };

        const nextList = fractures.map((f) =>
          f.fracture_id === fractureId ? updated : f
        );
        setFractures(nextList);
        setStats(computeStatsFromList(nextList));
        emitPourSignal(nextStatus === "REJECTED" ? "rejected" : "repaired");
        kintsugiAudio.playSealComplete(nextSeverity);

        setTxFeedback({
          phase: "FINALIZED",
          action: "arbitrate",
          txHash: null,
          error: null,
          targetFractureId: fractureId,
        });

        window.setTimeout(() => {
          setPouringId(null);
        }, 900);

        return updated;
      }

      // Live StudioNet On-Chain Arbitration
      setTxFeedback({
        phase: "SWITCHING_NETWORK",
        action: "arbitrate",
        txHash: null,
        error: null,
        targetFractureId: fractureId,
      });

      const okNet = await ensureStudioNet();
      if (!okNet) {
        setTxFeedback({
          phase: "FAILED",
          action: "arbitrate",
          txHash: null,
          error: "Chop seal wallet must be on GenLayer StudioNet (61999).",
          targetFractureId: fractureId,
        });
        return null;
      }

      try {
        const client = await createWriteClient();
        setTxFeedback({
          phase: "AWAITING_SIGNATURE",
          action: "arbitrate",
          txHash: null,
          error: null,
          targetFractureId: fractureId,
        });

        const { distribution, feeValue } = await client.estimateTransactionFees();
        const txHash = await client.writeContract({
          fees: { distribution, feeValue },
          address: KINTSUGI_CONTRACT_ADDRESS,
          functionName: "arbitrate_fracture",
          args: [fractureId],
          value: BigInt(0),
        });

        setPouringId(fractureId);
        emitPourSignal("pour");
        kintsugiAudio.playBrassLeverClack();

        setTxFeedback({
          phase: "INSPECTING_DIFF",
          action: "arbitrate",
          txHash: String(txHash),
          error: null,
          targetFractureId: fractureId,
        });

        let step = 0;
        stageTimerRef.current = window.setInterval(() => {
          step += 1;
          kintsugiAudio.playGoldPourStep(step);
          if (step >= 2) {
            emitPourSignal("pour");
            setTxFeedback((prev) =>
              prev.phase === "INSPECTING_DIFF"
                ? { ...prev, phase: "POURING_GOLD" }
                : prev
            );
          }
        }, 3200);

        const receipt = await client.waitForTransactionReceipt({
          hash: txHash,
          waitUntil: "finalized",
          retries: 160,
          interval: 3000,
        });

        clearStageTimer();

        const check = inspectReceiptExecution(receipt);
        if (!check.succeeded) {
          throw new Error(check.reason || "arbitrate_fracture reverted on-chain.");
        }

        results.current.set(fractureId, check.resultName);
        const updatedList = await refreshFractures();
        const updatedRecord =
          updatedList.find((f) => f.fracture_id === fractureId) ?? null;
        if (!updatedRecord || updatedRecord.status === "OPEN" || updatedRecord.audit_runs !== 1 ||
            updatedRecord.last_arbiter.toLowerCase() !== account?.toLowerCase()) {
          throw new Error("Finalized. Arbitration readback inconclusive.");
        }

        setTxFeedback({
          phase: "FINALIZED",
          action: "arbitrate",
          txHash: String(txHash),
          error: null,
          targetFractureId: fractureId,
        });

        if (updatedRecord) {
          emitPourSignal(
            updatedRecord.status === "REJECTED" ? "rejected" : "repaired"
          );
          kintsugiAudio.playSealComplete(updatedRecord.severity);
        }

        window.setTimeout(() => {
          setPouringId(null);
        }, 1100);

        return updatedRecord;
      } catch (err: unknown) {
        clearStageTimer();
        setPouringId(null);
        setTxFeedback((prev) => ({
          phase: "FAILED",
          action: "arbitrate",
          txHash: prev.txHash,
          error: formatReadableError(err),
          targetFractureId: fractureId,
        }));
        return null;
      }
    },
    [
      fractures,
      account,
      clearStageTimer,
      emitPourSignal,
      ensureStudioNet,
      createWriteClient,
      refreshFractures,
    ]
  );

  const arbitrationPending = useRef(false);
  const arbitrateFracture = useCallback(async (id: string) => {
    if (arbitrationPending.current) return null;
    arbitrationPending.current = true;
    try {
      return await runArbitration(id);
    } finally {
      arbitrationPending.current = false;
    }
  }, [runArbitration]);

  const resetTxFeedback = useCallback(() => {
    setTxFeedback({
      phase: "IDLE",
      action: null,
      txHash: null,
      error: null,
      targetFractureId: null,
    });
  }, []);

  return {
    fractures,
    stats,
    rpcStatus,
    isSandboxMode: !IS_KINTSUGI_LIVE,
    pouringId,
    pourSignal,
    txFeedback,
    refreshFractures,
    openFracture,
    arbitrateFracture,
    resetTxFeedback,
    emitPourSignal,
  };
}
