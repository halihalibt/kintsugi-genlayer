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
  disbursedSuffix: string;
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
  gaslessHint: string;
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
    brandSub: "OPEN-SOURCE BUG BOUNTY ARBITRATION // GENLAYER // STUDIONET 61999",
    metricEscrow: "TOTAL BOUNTY ESCROW:",
    metricRepaired: "REPAIRED FRACTURES:",
    metricOpen: "ACTIVE ARBITRATION:",
    sealConnect: "契 // CONNECT SENTINEL",
    sealConnected: "契 // SEAL ACTIVE",
    sealSub: "Press vermilion chop to link StudioNet wallet",
    scrollHint: "DESCEND ALONG THE GOLDEN SEAM",

    seamTitle: "BRANCHING VULNERABILITY SEAMS",
    seamSub: "TOUCH ANY WASHI DIFF SLIP TO LOAD INTO THE 1250°C TENMOKU KILN",
    selectToArbitrate: "LOAD INTO KILN BENCH",
    selectedForKiln: "IN KILN CRUCIBLE",
    openUnratedTag: "OPEN // UNRATED",

    kilnHeading: "GENLAYER AI CONSENSUS SEVERITY ARBITRATION BENCH",
    kilnSub: "gl.nondet.web.render -> ISSUE & PR DIFF -> 5-NODE OPTIMISTIC DEMOCRACY",
    quorumLabel: "AI VALIDATOR QUORUM:",
    severityLabel: "SEVERITY RATING:",
    justificationLabel: "JUSTIFICATION:",
    payoutLabel: "DISBURSEMENT RATIO:",
    leverTitle: "ARBITRATE & POUR GOLD //",
    leverPullHint: "PULL TO SEAL",
    leverPouring: "POURING 24K GOLD...",
    leverConnectSeal: "PRESS 契 SEAL FIRST",
    leverComplete: "GOLD SEALED · PULL TO RE-AUDIT",

    resolvedPrefix: "RESOLVED //",
    disbursedSuffix: "DISBURSED",
    urushiArtifactsLabel: "GOLDEN-REPAIRED CELADON ARTIFACTS",
    openFractureTitle: "OPEN NEW BUG BOUNTY FRACTURE",
    fieldTitle: "VULNERABILITY TITLE",
    fieldRepo: "TARGET REPOSITORY",
    fieldResearcher: "WHITEHAT RECIPIENT",
    fieldEscrow: "ESCROW DEPOSIT (GEN)",
    fieldIssueUrl: "ISSUE / REPORT URL (https://)",
    fieldPrUrl: "FIX PR / DIFF URL (https://)",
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
    gaslessHint: "0 GEN REQUIRED // GASLESS EXECUTION ON STUDIONET",
    audioOn: "Porcelain Chime Audio On",
    audioOff: "Porcelain Chime Muted",

    txSwitching: "Switching wallet to StudioNet (61999)...",
    txSign: "Confirm signature on your chop seal wallet...",
    txSubmitted: "Fracture transaction broadcast to StudioNet...",
    txInspecting: "Validators fetching live GitHub Issue & PR diff URLs...",
    txPouring: "Optimistic Democracy pouring molten 24K gold consensus...",
    txFinalized: "Gold lacquer solidified on StudioNet.",
    txFailed: "Arbitration rejected or contract reverted.",

    severityLabels: {
      UNRATED: "UNRATED (OPEN)",
      CRITICAL: "CRITICAL (100% BPS)",
      HIGH: "HIGH (60% BPS)",
      LOW: "LOW (20% BPS)",
      REJECTED: "REJECTED (0% BPS)",
    },
  },
  zh: {
    brandSub: "开源漏洞悬赏与修复定级金缮仲裁协议 // GENLAYER // STUDIONET 61999",
    metricEscrow: "托管赏金总额：",
    metricRepaired: "已金缮弥合裂隙：",
    metricOpen: "待仲裁裂隙：",
    sealConnect: "契 // 落印接入哨兵",
    sealConnected: "契 // 印信已落",
    sealSub: "轻按朱砂瓷印接入 StudioNet 签名钱包",
    scrollHint: "循金缮裂隙向下步入窑变深处",

    seamTitle: "瓷面分支漏洞裂隙",
    seamSub: "轻触任意和纸代码补丁切片，将其送入 1250°C 曜变天目窑炉仲裁",
    selectToArbitrate: "送入窑炉仲裁台",
    selectedForKiln: "当前窑炉聚焦",
    openUnratedTag: "待定级 // 未弥合",

    kilnHeading: "GENLAYER AI 共识定级与熔金仲裁台",
    kilnSub: "gl.nondet.web.render -> 抓取漏洞报告与补丁 -> 5 节点乐观民主共识",
    quorumLabel: "AI 验证者法定人数：",
    severityLabel: "漏洞定级结果：",
    justificationLabel: "共识法理裁决：",
    payoutLabel: "赏金浇筑比例：",
    leverTitle: "拉下铜闸 · 仲裁熔金 //",
    leverPullHint: "向下拨动封金",
    leverPouring: "24K 液态金漆涌流中...",
    leverConnectSeal: "请先轻按朱砂「契」印",
    leverComplete: "金线已凝 · 再次拉闸复审",

    resolvedPrefix: "已金缮结案 //",
    disbursedSuffix: "赏金已放行",
    urushiArtifactsLabel: "已弥合金缮青瓷残片",
    openFractureTitle: "刻开新漏洞悬赏裂隙",
    fieldTitle: "漏洞标题",
    fieldRepo: "目标开源仓库",
    fieldResearcher: "白帽接收地址",
    fieldEscrow: "托管赏金总额 (GEN)",
    fieldIssueUrl: "漏洞报告公开链接 (https://)",
    fieldPrUrl: "修复 PR / 补丁链接 (https://)",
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
    gaslessHint: "免 GAS 交互 // StudioNet 0 GEN 即可签名",
    audioOn: "瓷磬金漆声效已开",
    audioOff: "瓷磬声效静音",

    txSwitching: "正在切换钱包至 StudioNet (61999)...",
    txSign: "请在钱包中确认落印签名...",
    txSubmitted: "裂隙交易已广播至 StudioNet...",
    txInspecting: "验证者正在实时抓取 Issue 与 PR 补丁原文...",
    txPouring: "乐观民主验证者正在定级并浇筑 24K 金漆...",
    txFinalized: "金缮定级与赏金切分已永久刻入链上。",
    txFailed: "仲裁被拒绝或合约执行回滚。",

    severityLabels: {
      UNRATED: "待定级 (OPEN)",
      CRITICAL: "严重 CRITICAL (100%)",
      HIGH: "高危 HIGH (60%)",
      LOW: "低危 LOW (20%)",
      REJECTED: "驳回 REJECTED (0%)",
    },
  },
};
