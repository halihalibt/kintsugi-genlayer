export type Locale = "en" | "zh";

export interface KintsugiDict {
  brandSub: string;
  metricEscrow: string;
  metricRepaired: string;
  metricOpen: string;
  sealConnect: string;
  sealConnected: string;
  sealSub: string;
  scrollHint: string;

  // Stage 2: Seam fractures
  seamTitle: string;
  seamSub: string;
  selectToArbitrate: string;
  selectedForKiln: string;
  openUnratedTag: string;

  // Stage 3: Tenmoku Kiln Arbitration Bench
  kilnHeading: string;
  kilnSub: string;
  quorumLabel: string;
  noReceipt: string;
  pending: string;
  severityLabel: string;
  justificationLabel: string;
  payoutLabel: string;
  leverTitle: string;
  leverPullHint: string;
  leverPouring: string;
  leverConnectSeal: string;
  leverComplete: string;

  // Stage 4: Obsidian Urushi & New Fracture Slate
  resolvedPrefix: string;
  urushiArtifactsLabel: string;
  openFractureTitle: string;
  fieldTitle: string;
  fieldRepo: string;
  fieldResearcher: string;
  fieldEscrow: string;
  fieldIssueUrl: string;
  fieldPrUrl: string;
  fieldRubric: string;
  deployFractureBtn: string;
  deployingFractureBtn: string;
  sandboxNotice: string;

  // Wallet Chop Drawer & Telemetry
  chainLive: string;
  chainSandbox: string;
  chainSyncing: string;
  chainOffline: string;
  sealDrawerTitle: string;
  sealDrawerSub: string;
  detectedWallets: string;
  noWalletMsg: string;
  disconnect: string;
  switchStudioNet: string;
  feeHint: string;
  audioOn: string;
  audioOff: string;

  // Tx Lifecycle
  txSwitching: string;
  txSign: string;
  txSubmitted: string;
  txInspecting: string;
  txPouring: string;
  txFinalized: string;
  txFailed: string;

  severityLabels: Record<string, string>;
}

export const DICTIONARY: Record<Locale, KintsugiDict> = {
  en: {
    brandSub: "GHSA & OPENZEPPELIN RELEASE NOTES // GENLAYER // STUDIONET 61999",
    metricEscrow: "DECLARED BOUNTIES:",
    metricRepaired: "REPAIRED FRACTURES:",
    metricOpen: "OPEN CASES:",
    sealConnect: "契 // CONNECT SENTINEL",
    sealConnected: "契 // SEAL ACTIVE",
    sealSub: "Press vermilion chop to link StudioNet wallet",
    scrollHint: "DESCEND ALONG THE GOLDEN SEAM",

    seamTitle: "BRANCHING VULNERABILITY SEAMS",
    seamSub: "SELECT A RELEASE RECORD TO VIEW THE EVIDENCE IN THE KILN",
    selectToArbitrate: "LOAD INTO KILN BENCH",
    selectedForKiln: "IN KILN CRUCIBLE",
    openUnratedTag: "OPEN // UNRATED",

    kilnHeading: "GENLAYER AI CONSENSUS SEVERITY ARBITRATION BENCH",
    kilnSub: "GHSA ADVISORY + OFFICIAL RELEASE NOTES // GENLAYER CONSENSUS",
    noReceipt: "NO RECEIPT",
    pending: "PENDING",
    quorumLabel: "RECEIPT CONSENSUS:",
    severityLabel: "SEVERITY RATING:",
    justificationLabel: "JUSTIFICATION:",
    payoutLabel: "RECORDED SHARE:",
    leverTitle: "ARBITRATE & POUR GOLD //",
    leverPullHint: "PULL TO SEAL",
    leverPouring: "POURING 24K GOLD...",
    leverConnectSeal: "PRESS 契 SEAL FIRST",
    leverComplete: "CASE CLOSED",

    resolvedPrefix: "RESOLVED //",
    urushiArtifactsLabel: "GOLDEN-REPAIRED CELADON ARTIFACTS",
    openFractureTitle: "OPEN NEW BUG BOUNTY FRACTURE",
    fieldTitle: "VULNERABILITY TITLE",
    fieldRepo: "TARGET REPOSITORY",
    fieldResearcher: "PUBLIC ATTRIBUTION",
    fieldEscrow: "DECLARED BOUNTY (GEN)",
    fieldIssueUrl: "GHSA ADVISORY JSON URL",
    fieldPrUrl: "OFFICIAL RELEASE NOTES URL",
    fieldRubric: "TARGET SEVERITY RUBRIC",
    deployFractureBtn: "DEPLOY FRACTURE // STUDIONET 61999",
    deployingFractureBtn: "CARVING FRACTURE ON-CHAIN...",
    sandboxNotice:
      "Kiln Sandbox Active: Simulated records only. No on-chain transactions.",

    chainLive: "STUDIONET 61999 // LIVE",
    chainSandbox: "STUDIONET 61999 // SANDBOX",
    chainSyncing: "SYNCING KILN",
    chainOffline: "RPC RETRY",
    sealDrawerTitle: "VERMILION CHOP SEAL // SIGNER",
    sealDrawerSub: "EIP-6963 Auto-Discovery · StudioNet 61999",
    detectedWallets: "DETECTED SEALS",
    noWalletMsg:
      "No browser EVM wallet detected. Install MetaMask, Rabby, OKX, or Bitget Wallet to press your seal.",
    disconnect: "LIFT SEAL",
    switchStudioNet: "SWITCH TO STUDIONET (61999)",
    feeHint: "Declarations and ratios only. No bounty custody or transfers. Writes use test GEN.",
    audioOn: "Porcelain Chime Audio On",
    audioOff: "Porcelain Chime Muted",

    txSwitching: "Switching wallet to StudioNet (61999)...",
    txSign: "Confirm signature on your chop seal wallet...",
    txSubmitted: "Fracture transaction broadcast to StudioNet...",
    txInspecting: "Awaiting GHSA and release notes review...",
    txPouring: "Optimistic Democracy pouring molten 24K gold consensus...",
    txFinalized: "Record finalized and verified.",
    txFailed: "Transaction or verification failed.",

    severityLabels: {
      UNRATED: "UNRATED (OPEN)",
      CRITICAL: "CRITICAL (100%)",
      HIGH: "HIGH (60%)",
      LOW: "LOW (20%)",
      REJECTED: "REJECTED (0%)",
    },
  },
  zh: {
    brandSub: "GHSA 公告与 OpenZeppelin 官方发布说明核验 // GENLAYER // STUDIONET 61999",
    metricEscrow: "申报赏金总额：",
    metricRepaired: "已金缮弥合裂隙：",
    metricOpen: "待仲裁裂隙：",
    sealConnect: "契 // 落印接入哨兵",
    sealConnected: "契 // 印信已落",
    sealSub: "轻按朱砂瓷印接入 StudioNet 签名钱包",
    scrollHint: "循金缮裂隙向下步入窑变深处",

    seamTitle: "瓷面分支漏洞裂隙",
    seamSub: "轻触和纸记录，查看公告与官方发布说明",
    selectToArbitrate: "送入窑炉仲裁台",
    selectedForKiln: "当前窑炉聚焦",
    openUnratedTag: "待定级 // 未弥合",

    kilnHeading: "GENLAYER AI 共识定级与熔金仲裁台",
    kilnSub: "GHSA 公告与官方发布说明核验 // GENLAYER 共识",
    noReceipt: "暂无回执",
    pending: "待仲裁",
    quorumLabel: "回执共识结果：",
    severityLabel: "漏洞定级结果：",
    justificationLabel: "共识法理裁决：",
    payoutLabel: "仲裁比例：",
    leverTitle: "拉下铜闸 · 仲裁熔金 //",
    leverPullHint: "向下拨动封金",
    leverPouring: "24K 液态金漆涌流中...",
    leverConnectSeal: "请先轻按朱砂「契」印",
    leverComplete: "已结案",

    resolvedPrefix: "已金缮结案 //",
    urushiArtifactsLabel: "已弥合金缮青瓷残片",
    openFractureTitle: "刻开新漏洞悬赏裂隙",
    fieldTitle: "漏洞标题",
    fieldRepo: "目标开源仓库",
    fieldResearcher: "公开署名",
    fieldEscrow: "申报赏金 (GEN)",
    fieldIssueUrl: "GHSA 公告 JSON 链接",
    fieldPrUrl: "官方发布说明链接",
    fieldRubric: "定级标准与验收细则",
    deployFractureBtn: "刻入裂隙上链 // STUDIONET 61999",
    deployingFractureBtn: "正在写入 STUDIONET...",
    sandboxNotice:
      "当前为窑炉演练沙盒：仅展示模拟记录，不会发送链上交易。",

    chainLive: "STUDIONET 61999 // 实链",
    chainSandbox: "STUDIONET 61999 // 沙盒",
    chainSyncing: "同步窑炉状态",
    chainOffline: "节点重连",
    sealDrawerTitle: "朱砂瓷印 // 签名密钥舱",
    sealDrawerSub: "EIP-6963 自动发现 · StudioNet 61999",
    detectedWallets: "已探测钱包印信",
    noWalletMsg:
      "未检测到 EVM 钱包插件。请安装 MetaMask、Rabby、OKX 或 Bitget 钱包以落印签名。",
    disconnect: "起印断开",
    switchStudioNet: "切换至 STUDIONET (61999)",
    feeHint: "仅记录赏金申报与仲裁比例，不托管或转账。写入需测试 GEN。",
    audioOn: "瓷磬金漆声效已开",
    audioOff: "瓷磬声效静音",

    txSwitching: "正在切换钱包至 StudioNet (61999)...",
    txSign: "请在钱包中确认落印签名...",
    txSubmitted: "裂隙交易已广播至 StudioNet...",
    txInspecting: "等待 GHSA 公告与官方发布说明核验…",
    txPouring: "乐观民主验证者正在定级并浇筑 24K 金漆...",
    txFinalized: "链上记录已最终确认并读回。",
    txFailed: "交易或状态验证失败。",

    severityLabels: {
      UNRATED: "待定级 (OPEN)",
      CRITICAL: "严重 CRITICAL (100%)",
      HIGH: "高危 HIGH (60%)",
      LOW: "低危 LOW (20%)",
      REJECTED: "驳回 REJECTED (0%)",
    },
  },
};
