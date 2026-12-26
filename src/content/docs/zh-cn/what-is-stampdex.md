---
title: 什么是 StampDEX
description: StampDEX 做什么、刻意不做什么、为什么不自称非托管，以及它在 Bitcoin Universe 生态中的位置。
sidebar:
  order: 2
source:
  path: product scope, legal/custodyClaims, terms of service copy
  verified: "2026-09-01"
contentType: reference
audiences: [traders, collectors, developers]
products: [stamps]
protocols: [src20, stamps, bitcoin]
difficulty: intro
estimatedMinutes: 5
lifecycle: stable
releaseStatus: live
lastReviewedBy: docs-stampdex maintainers
---

StampDEX 是面向两种比特币协议的交易市场和浏览器，网址为 [stampdex.fun](https://stampdex.fun)。

## 您可以在这里做什么

- 浏览每个 SRC-20 代币的市场数据、部署身份和铸造进度。无需钱包。
- 根据真实的已签名挂单交易 SRC-20 代币，签名之前会展示每一个数字。
- 探索 Bitcoin Stamps 及其合集，并通过 Counterparty 分发器购买。
- 跟踪某个钱包的持仓、未完成订单和动态。
- 通过无需密钥的公开 API，读取与网站相同的数据。

## 它不是什么

**它不是托管型交易所**。您没有 StampDEX 账户，没有 StampDEX 余额，也没有充值地址。没有什么需要提现。

**它也不是完全非托管的，StampDEX 也不这样宣称**。购买 SRC-20 时，您的付款会经过由 StampDEX 控制的托管地址，直到代币到达您手中。应用代码仓库中有一项测试：如果产品文案把 StampDEX 称为非托管交易所或免信任市场，构建就会失败，目的正是防止这种说法又悄悄出现。[资金保管页面](/docs-stampdex/zh-cn/concepts/custody/)准确画出了每个阶段资金所在的位置。

**它不是钱包**。它从不持有您的密钥或助记词，也从不索要其中任何一项。

**它不是财务顾问**。它展示身份和市场事实，并构建交易。决定由您作出。

## 它有何不同

- **注明来源**。每个市场数字都注明来自哪项服务，实时状态端点会报告索引来源、它落后比特币最新区块多少，以及其运营方。请参阅[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)。
- **未知绝不等于零**。没有任何来源给出答案的数字显示为未知。请参阅[未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)。
- **完整身份**。代币会展示其部署交易和区块。Stamps 会展示编号、资产 ID、创作者和文件哈希。仅凭名称绝不能代表身份。
- **所见即所签**。交易都是 PSBT，由您自己的钱包审查并签名。
- **冷清的市场看起来就是冷清的**。没有编造的交易量，没有倒计时噱头，没有虚假的紧迫感。

## 它在 Bitcoin Universe 中的位置

Bitcoin Universe 生态注册表将 `stamps` 和 `src20` 都记录为交易市场归 StampDEX 所有，`availability: enabled`，`mode: external-execution`。其他 Universe 产品可以展示 Stamp 或代币余额；订单簿、撮合和结算则属于 StampDEX。请参阅[您能做什么、不能做什么](/docs-stampdex/zh-cn/capabilities/)。

## 下一步

- [从这里开始](/docs-stampdex/zh-cn/start-here/)
- [Bitcoin Stamps](/docs-stampdex/zh-cn/concepts/bitcoin-stamps/)
- [SRC-20](/docs-stampdex/zh-cn/concepts/src20/)
