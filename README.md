# KINTSUGI

[Open KINTSUGI](https://halihalibt.github.io/kintsugi-genlayer/)

KINTSUGI lets maintainers and reviewers compare a published OpenZeppelin Contracts security advisory with the release that documents its fix. A GenLayer Intelligent Contract records the review, its evidence and the proposed share of a declared bounty.

[Stable StudioNet contract](https://explorer-studio.genlayer.com/address/0xb70bc21FCf9711267D934E056fCF65C1f7323C1b) · Chain 61999

## Review a release

Select an open record, inspect the advisory and release notes, connect a StudioNet wallet and pull the brass lever. Signing a review uses test GEN. A case can be adjudicated once by any account. A failed review leaves it open.

The form defaults to GHSA-5vp3-v4hc-gx76 and the official OpenZeppelin 4.3.2 release notes. Review the example before signing. For another case, update the advisory and version together. Use the repository name `OpenZeppelin/openzeppelin-contracts`, a public attribution, a declared amount such as `0 GEN`, a descriptive title and a severity rubric. Supply the raw GitHub reviewed advisory JSON and the tagged release's raw CHANGELOG.md. Example pair for the UUPSUpgradeable release:

- https://raw.githubusercontent.com/github/advisory-database/main/advisories/github-reviewed/2021/09/GHSA-5vp3-v4hc-gx76/GHSA-5vp3-v4hc-gx76.json
- https://raw.githubusercontent.com/OpenZeppelin/openzeppelin-contracts/v4.3.2/CHANGELOG.md

Use only public material. Titles, attributions and declared amounts are user statements. No tokens are held or paid. The historical cases use disclosed issues and release notes. They do not attest to an actual bounty agreement.

## Decision rules

The leader and validators fetch both documents independently. The advisory must cover the npm package and identify the release as a fixed version. The model evaluates whether that release describes a corresponding fix. Each validator compares the advisory identifier, modification date, published severity, version, release section and decision, allowing up to 25 points of confidence difference.

A matched critical, high or low review records 100%, 60% or 20% respectively. Moderate maps to low. Rejection records zero. REPAIRED means the published remediation was matched, without independent code execution or verification of a deployed application. The excerpt shows official release notes. The contract does not review PR diffs. Only OPEN cases can be submitted for arbitration. The UI shows the consensus result from archived review receipts or a finalized receipt observed in this session. If neither is available the result is marked unavailable. The gold ring is decorative. The contract leaves the legacy vote counter at zero because actual votes belong to the transaction receipt.

Remote availability, changing advisories, incomplete release notes and model disagreement can prevent a decision. Only the first 3,000 characters of the release section and 1,400 characters of advisory details are assessed. The register is public and unpaginated.

## Verification

The contract uses a pinned GenVM runtime. Local policy tests use synthetic inputs and isolated storage. Run `python -m unittest discover -s tests` and `genvm-lint check contracts/kintsugi_bounty_arbiter.py --json`. The frontend uses Node.js and builds with `npm ci && npm run build` in `frontend`.

[Finalized receipts and state](evidence/studionet.json) cover deployment, three registrations and two decisions. All six reached majority agreement with successful execution. PR-1042 matched the critical TimelockController fix (10,000 bps), PR-1043 matched the high ECDSA fix (6,000 bps), and PR-1044 was open at readback. The ECDSA review went through three rotations before finality.

The initial client attempt lacked a fee estimate and a subsequent RPC request returned a gateway error before broadcast. The successful calls used the StudioNet fee estimate. The initial client build failed with TS2304 because two calls to lerp lacked a definition. The client now defines linear interpolation locally, estimates protocol fees and checks finalized execution and state readback.
