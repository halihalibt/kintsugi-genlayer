export type FractureStatus = "OPEN" | "REPAIRED" | "REJECTED";
export type SeverityRating = "UNRATED" | "CRITICAL" | "HIGH" | "LOW" | "REJECTED";

export interface BountyFracture {
  fracture_id: string;
  title: string;
  repo_name: string;
  researcher: string;
  escrow_amount: string;
  issue_url: string;
  pr_url: string;
  severity_rubric: string;
  status: FractureStatus;
  severity: SeverityRating;
  payout_bps: number; // 10000 = 100%, 6000 = 60%, 2000 = 20%, 0 = 0%
  confidence_score: number; // 0..100
  quorum_votes: number; // 0..5
  diff_excerpt: string;
  justification: string;
  source_status: string;
  submitter: string;
  last_arbiter: string;
  audit_runs: number;
}

export interface KilnStats {
  total_fractures: number;
  repaired_count: number;
  open_count: number;
  rejected_count: number;
  total_audits: number;
  critical_count: number;
}

export type TxLifecyclePhase =
  | "IDLE"
  | "SWITCHING_NETWORK"
  | "AWAITING_SIGNATURE"
  | "SUBMITTED"
  | "INSPECTING_DIFF"
  | "POURING_GOLD"
  | "FINALIZED"
  | "FAILED";

export const KINTSUGI_NETWORK = {
  chainId: 61999,
  chainIdHex: "0xf22f",
  chainName: "GenLayer StudioNet",
  rpcUrl: "https://studio.genlayer.com/api",
  explorerUrl: "https://explorer-studio.genlayer.com",
  nativeCurrency: {
    name: "GEN",
    symbol: "GEN",
    decimals: 18,
  },
} as const;

export const KINTSUGI_CONTRACT_ADDRESS =
  "0xb70bc21FCf9711267D934E056fCF65C1f7323C1b" as `0x${string}`;

export const IS_KINTSUGI_LIVE =
  KINTSUGI_CONTRACT_ADDRESS.toLowerCase() !==
  "0x0000000000000000000000000000000000000000";

export interface KilnStageMeta {
  id: string;
  tempLabel: string;
  stageEn: string;
  stageZh: string;
}

export const KILN_STAGES: KilnStageMeta[] = [
  { id: "stage-surface", tempLabel: "0°C", stageEn: "SURFACE", stageZh: "月白釉面" },
  { id: "stage-seam", tempLabel: "1180°C", stageEn: "SEAM", stageZh: "裂隙文书" },
  { id: "stage-kiln", tempLabel: "1250°C", stageEn: "KILN", stageZh: "曜变熔金" },
  { id: "stage-urushi", tempLabel: "URUSHI", stageEn: "URUSHI", stageZh: "黑漆开裂" },
];

// Used ONLY when KINTSUGI_CONTRACT_ADDRESS is 0x0000... (pre-deployment craft showcase)
export const SANDBOX_FRACTURES: BountyFracture[] = [
  {
    fracture_id: "PR-1042",
    title: "MEMORY RE-ENTRANCY EXPLOIT",
    repo_name: "vault-protocol/timelock-core",
    researcher: "0x7cA920E14F8b39D0219cA45B7e41B",
    escrow_amount: "120,000 GEN",
    issue_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    pr_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/README.md",
    severity_rubric:
      "CRITICAL (100%): Direct treasury drain or timelock bypass. HIGH (60%): Unauthorized state mutation. LOW (20%): Bounded exception leak.",
    status: "REPAIRED",
    severity: "CRITICAL",
    payout_bps: 10000,
    confidence_score: 98,
    quorum_votes: 5,
    diff_excerpt: `- (bool ok,) = recipient.call{value: amt}("");\n- lockedBalances[recipient] -= amt;\n+ lockedBalances[recipient] -= amt;\n+ require(!timelockPaused, "TIMELOCK_GUARD");\n+ (bool ok,) = recipient.call{value: amt}("");`,
    justification:
      "Compromised treasury timelock re-entrancy confirmed. Patch restores strict checks-effects-interactions; 100% gold seal poured.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_arbiter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 1,
  },
  {
    fracture_id: "PR-1039",
    title: "ARBITRARY STATE MUTATION",
    repo_name: "helix-dao/governance-executor",
    researcher: "0x42F08B31c7E0194A82210D7a88C21",
    escrow_amount: "75,000 GEN",
    issue_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/package.json",
    pr_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    severity_rubric:
      "CRITICAL (100%): Direct fund drain. HIGH (60%): Unchecked role or storage mutation. LOW (20%): Non-critical edge revert.",
    status: "REPAIRED",
    severity: "HIGH",
    payout_bps: 6000,
    confidence_score: 91,
    quorum_votes: 5,
    diff_excerpt: `- function setQuorumWeight(uint256 w) external {\n+ function setQuorumWeight(uint256 w) external onlyTimelock {\n+   require(w >= MIN_QUORUM && w <= MAX_QUORUM);\n    quorumWeight = w;`,
    justification:
      "Unauthenticated quorum weight mutation blocked by adding onlyTimelock guard and bounds check. High-severity 60% bounty released.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_arbiter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 1,
  },
  {
    fracture_id: "PR-1035",
    title: "OVERFLOW EXCEPTION LEAK",
    repo_name: "meridian-sdk/price-accumulator",
    researcher: "0x91E40C22a5F8801C3B6712d4E90aF",
    escrow_amount: "30,000 GEN",
    issue_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    pr_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/README.md",
    severity_rubric:
      "CRITICAL (100%): Loss of user funds. HIGH (60%): Protocol halt. LOW (20%): Arithmetic overflow DoS in view helper.",
    status: "REPAIRED",
    severity: "LOW",
    payout_bps: 2000,
    confidence_score: 88,
    quorum_votes: 4,
    diff_excerpt: `- return (spotPrice * weightSum) / precision;\n+ return Math.mulDiv(spotPrice, weightSum, precision);`,
    justification:
      "Intermediate multiplication overflow in view estimator resolved via safe mulDiv. No funds at risk; 20% low-severity bounty cleared.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_arbiter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 1,
  },
  {
    fracture_id: "PR-1045",
    title: "UNBOUNDED SIGNATURE REPLAY",
    repo_name: "kintsugi-bridge/relay-verifier",
    researcher: "0x38D1A70b22E9014C6629F1a7B209E",
    escrow_amount: "160,000 GEN",
    issue_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/README.md",
    pr_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    severity_rubric:
      "CRITICAL (100%): Cross-chain replay allowing duplicate mint or withdrawal. HIGH (60%): Replayable governance vote. LOW (20%): Event spam.",
    status: "OPEN",
    severity: "UNRATED",
    payout_bps: 0,
    confidence_score: 0,
    quorum_votes: 0,
    diff_excerpt: `- bytes32 digest = keccak256(abi.encode(to, amount));\n+ bytes32 digest = keccak256(abi.encode(block.chainid, nonce++, to, amount));\n+ require(!usedDigests[digest], "REPLAY_BLOCKED");`,
    justification:
      "Raw porcelain fracture awaiting GenVM AI consensus. Pull the brass kiln lever below to rate severity and pour molten 24K gold.",
    source_status: "PENDING",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_arbiter: "",
    audit_runs: 0,
  },
];

export function formatShortAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr || "—";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function parseNumericGen(amountStr: string): number {
  const cleaned = amountStr.replace(/[^0-9.]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function formatGenTotal(n: number): string {
  return `${Math.round(n).toLocaleString("en-US")} GEN`;
}

export function computeDisbursedGen(fracture: BountyFracture): number {
  if (fracture.status !== "REPAIRED") return 0;
  return Math.round((parseNumericGen(fracture.escrow_amount) * fracture.payout_bps) / 10000);
}
