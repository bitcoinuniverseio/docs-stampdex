---
title: 更新日志与版本历史
description: 记录 StampDEX 各版本功能迭代、安全增强与文档演进的发布档案。
source:
  repo: bitcoinuniverseio/docs-stampdex
  path: this repository
  verified: "2026-09-01"
contentType: reference
audiences: [traders, collectors, developers]
products: [src20, stamps]
protocols: [src20, stamps, bitcoin]
difficulty: intro
estimatedMinutes: 5
lifecycle: stable
releaseStatus: live
lastReviewedBy: docs-stampdex maintainers

---

:::note
本页尚未完整翻译，部分内容仍为英文。[查看英文原文](/docs-stampdex/project/changelog/)
:::



## 2026-12-22

更简洁的 StampDEX 已在 [stampdex.fun](https://stampdex.fun) 上线。

- 首页以代币、代币图像和实时价格为主。
- 代币页将价格、图表、活动和交易面板放在同一屏。
- 付款步骤列出价格、全部费用和您需支付的总额，三者始终相加一致。
- Stamps、Names、Loans、Auctions、Atomic、Swap 和交易台使用同样简短的表单。
- 数据源不可用时，页面用一行文字说明并提供重试，同时继续显示仍可用的内容。
- 名称可以带或不带 `.btc` 打开。
- 搜索可直接回答问题（例如“我的退款在哪里？”），也可用日常词语打开页面。
- 付款步骤说明：代币到账前，您的 BTC 由 StampDEX 保管。
- 暂无内容的 Loans、Auctions、Atomic、Launches、Pools 和 Swap 页面用三步图示说明用法。

## 2026-09-23

StampDEX 现在只支持 Bitcoin Stamps 与 SRC-20。Counterparty 仅作为 stamps 所依赖的底层保留。
[应用拉取请求 126](https://github.com/bitcoinuniverseio/stampdex/pull/126) 实现了这一改动。
该变更尚未部署。

- 删除了“新兴市场与私密结算”页面。该页介绍的协议 StampDEX 已不再提供。
- 从[钱包](/docs-stampdex/zh-cn/reference/wallets/)页面删除了这些协议的钱包操作和协议行。
  该页现列出应用源码声明的三项 Stamp 借贷操作。
- 在[发布证据](/docs-stampdex/zh-cn/project/release-evidence/)页面添加了一条带日期的说明。
  该页较早的各节作为历史记录保留。

## 2026-09-02

The documentation experience release. The facts did not change; everything around
them did.

- A real visual system: design tokens with a 64-pair WCAG 2.2 AA contrast
  contract in both themes, self-hosted Inter and JetBrains Mono subsets, brand
  assets built from the perforated-plate mark, a custom header with the
  documentation sections and a visible release chip, and a trust strip on every
  material page showing lifecycle, applicable release, last verified date,
  chain, owning source, and verification state.
- A screenshot and evidence studio: captures declared in a strict manifest,
  taken by a runner that verifies the production commit before it shoots,
  masked for volatile regions, regenerated responsively, held to freshness
  windows and a secret scan. Production captures at app commit 38bc2a0e, plus
  controlled fixture recordings that never pass as production. The
  [Visual product atlas](/docs-stampdex/product-atlas/) indexes all of it.
- Interactive explainers generated from machine truth: the order-state explorer
  reads the application's OrderStatus enum, the wallet capability explorer reads
  the application's capability source, and the fee explorer computes from the
  released fee snapshot. Learning paths, a custody explorer, and a transaction
  anatomy explorer complete the set.
- An API developer hub: the public OpenAPI 3.1 document generated in the
  application repository, snapshotted here, rendered by a self-hosted Scalar
  reference, downloadable, and discoverable at /.well-known/api-catalog.
- Machine and agent access: llms-full.txt, a Markdown representation of every
  page with view and copy actions, a JSON page index, and the read-only
  stampdex-docs-mcp server with contract tests.
- Release truth: the header compares production against the commit these pages
  describe, pull request previews publish isolated and noindexed, and high-risk
  pages past their review window now fail the build instead of passing quietly.
Dates are the dates the change was verified against the product, not the dates it was
written.

## 2026-09-01

The documentation was rebuilt as a static site with local search, and re-grounded
against the Bitcoin Universe ecosystem capability registry rather than against product
copy alone.

New pages, each answering a question the previous set did not:

- [What you can and cannot do](/docs-stampdex/zh-cn/capabilities/) and the
  [capability matrix](/docs-stampdex/zh-cn/reference/capability-matrix/), generated from the
  registry so a supported or unsupported action cannot drift from the platform record.
- [Where your funds are](/docs-stampdex/zh-cn/concepts/custody/), with a custody ledger
  drawn stage by stage for both protocols.
- [Change a listing price](/docs-stampdex/zh-cn/guides/change-a-listing-price/), because
  `update-listing` is recorded as unsupported and the reason matters.
- [Offers](/docs-stampdex/zh-cn/concepts/offers/), which says plainly that an offers surface
  existing is not the same as offers being a released way to trade.
- [Release evidence](/docs-stampdex/zh-cn/project/release-evidence/), which states which
  actions have recorded mainnet evidence and which do not.
- [Recovery](/docs-stampdex/zh-cn/concepts/recovery/),
  [Settlement lifecycle](/docs-stampdex/zh-cn/concepts/settlement-lifecycle/),
  [Order states](/docs-stampdex/zh-cn/reference/order-states/),
  [Unknown is not zero](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/),
  [Deployment identity](/docs-stampdex/zh-cn/concepts/deployment-identity/),
  [Review a 部分签名的比特币交易 (PSBT) before signing](/docs-stampdex/zh-cn/guides/psbt-review/),
  [Rate limits](/docs-stampdex/zh-cn/api/rate-limits/),
  [Status and version](/docs-stampdex/zh-cn/api/status/), and
  [Worked examples](/docs-stampdex/zh-cn/api/examples/).

Corrections to what was previously published here:

- Settlement waits for **two** confirmations, not one. The earlier pages implied one.
- The 服务费 is 1.5% **per side**, so a trade carries **3% in total**. That total
  was previously left for the reader to compute, and the 500 sat per-side minimum
  reaches 50% of a trade at the 2,000 sat listing floor. See
  [Fees](/docs-stampdex/zh-cn/reference/fees/).
- Order states now carry their API values, such as `awaiting_tx3` and
  `awaiting_tx3_confirmation`, alongside the friendly names.
- The deployment gate has seven states, not five. `unknown` and `unavailable` were
  already distinguished; `loading`, `replace`, and `mismatch` are now named too.
- Cross-origin browser access to the JSON API is allow-listed, not open. The earlier
  API pages did not say so, which would have cost a developer an afternoon.

## 2026-08-30, third release

- Asset identity: a token page now has an address that names its deployment,
  `/trade/src20/<ticker>/<deploy transaction>`. That is what Copy link gives you and
  what a market row opens, so a link cannot open a different token for whoever
  receives it.
- Asset identity: the shorter `/trade/src20/<ticker>` still works and now resolves
  before it shows a market. One deployment moves you to the longer link. More than one
  shows you each deployment and asks. A ticker with no deployment says so. An index
  that did not answer says that instead, which is a different thing. Only the first
  opens a market.
- Search: a 64 character transaction id now offers the SRC-20 deployment alongside the
  stamp, and picks neither for you.
- Wallets: the [wallet page](/docs-stampdex/zh-cn/reference/wallets/) now carries a table of
  what each wallet can actually do here, generated from the code that talks to it. OKX
  Wallet no longer appears to support listing, cancelling, or minting, because it does
  not.
- Wallets: Leather is supported for connecting and signing. StampDEX shows your Stamps
  and SRC-20 and Leather signs for them; Leather does not display those assets itself.
- Wallets: an Xverse session now ends when you switch accounts inside the wallet,
  instead of carrying on with the address you left.
- Market board: a token nobody has priced no longer sorts as though its price were
  zero, and a price range filter no longer returns it as a match. On 2026-08-28, 258 of
  500 rows had no price from any source.

## 2026-08-30, second release

- Asset identity: the market board and every search result now print the deployment
  transaction behind a ticker, in a column that used to hold three scores named
  Liquidity, Momentum, and Risk. Those scores came from a formula StampDEX never
  published and counted a missing reading as a zero, so they are gone.
- Search: two deployments that share a ticker no longer collapse into one result. Both
  appear, each with its own deployment transaction.
- Search: a result with no volume reading says unknown instead of 0, and a result with
  no listing reading no longer shows a Listed badge.
- Address holdings: `/address/<address>` shows what any Bitcoin address holds, read
  from the public index, with no wallet connection. The older `/shelf/<address>` links
  open the same page.
- Removed: the daily games, the pack-opening and battle hub, and the points, streaks,
  badges, and confetti that went with them. StampDEX is a market, and a market this
  thin cannot afford invented activity.

## 2026-08-30

- Buying: the buy panel says where your BTC goes before you sign, not only after
  settlement, and it says so whether or not you use the review step.
- Market data: a missing reading now prints a double dash that a screen reader
  announces as Unknown, and a real zero prints as 0. The source map decides which one
  you see.
- Market data: totals name their coverage, so a volume figure cannot be read as
  covering the whole board.

## 2026-08-28

First release of this documentation. Every page was verified against the StampDEX
repository and the live production site and API on this date. Screenshots were captured
from production the same day.

Covers: the market and token terminal, the stamps explorer, buying and selling SRC-20,
collecting stamps, orders and settlement, fees, wallets, safety, data sources, the
portfolio, troubleshooting, and the read API.
