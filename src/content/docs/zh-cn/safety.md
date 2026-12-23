---
title: 安全与信任
description: StampDEX 能对您的资金做什么、不能做什么，它拒绝对自己作出哪些宣称，以及如何逐一核实。
source:
  path: legal/custodyClaims, escrow key handling, terms of service copy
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

## 您的密钥始终归您

StampDEX 从不索要私钥或助记词。它负责构建交易；您的钱包负责展示交易并签名，或者拒绝。没有您在自己钱包中作出的签名，任何操作都不能花费您地址中的资金。

## StampDEX 拒绝作出的宣称

StampDEX 不是非托管交易所，也不这样描述自己。应用代码仓库中有一项测试：如果产品文案把它称为非托管市场或免信任交易所，构建就会失败，这样这种说法就不会随着某次营销改稿又悄悄出现。

它在自己的条款中是这样说的：

> StampDEX 是一个软件界面。我们从不持有您的私钥、助记词或 Stamps。
>
> 购买 SRC-20 则不同。您的付款会进入由 StampDEX 控制的交易地址，并在代币转给您时放款给卖方。如果代币转账失败，这笔付款会留在交易地址中，直到运营人员完成交易或将其退回。

这两部分同时成立。正因如此，[您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)才单独成为一页。

## 交易期间资金存放在哪里

**SRC-20**：在您付款之前，代币留在卖方手中。付款之后，您的付款和代币存放在专为该笔挂单创建的托管地址中。StampDEX 在服务器端生成并持有这些密钥，加密保存，时间为该笔交易的持续期间；密钥从不发送到浏览器，也从不由任何 API 返回，未签名的草稿过期时密钥会被丢弃。

**Bitcoin Stamps**：没有任何东西存放在 StampDEX。通过 Counterparty 分发器购买，就是您与卖方分发器之间的一笔比特币交易。

## 所见即所签

在任何签名之前，StampDEX 都会展示资产的身份、数量、单价、总价、费用以及涉及的地址。单价绝不会与总价矛盾：如果某个挂单存储的数字不一致，API 会拒绝提供该挂单。

如果您的钱包显示的数字与审查界面不同，请不要签名，并向我们报告。请参阅[签名前审查 PSBT](/docs-stampdex/zh-cn/guides/psbt-review/)。

## 诚实的数字

- 数据源没有给出答案的数值显示为未知，绝不显示为 0。请参阅[未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)。
- 每个市场数字都注明来源，来源映射包含在 API 响应中。请参阅[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)。
- 没有虚假的紧迫感，没有虚假的围观人数，没有编造的交易量。冷清的市场看起来就是冷清的。
- 如果某个市值按算术推算明显荒谬，会报告为未知，而不是照搬。

## 自行核实部署版本

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/version
```

返回生产环境中正在运行的确切 commit。该 commit 指向的代码就是为您提供服务的代码。

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/status
```

列出索引来源、其运营方，以及它落后比特币最新区块多少。

## StampDEX 无法承诺的事

- **比特币确认时间**。这由手续费和网络需求决定。
- **第三方索引数据的完整性**。[数据来源页面](/docs-stampdex/zh-cn/concepts/data-provenance/)说明了哪些读取来自第三方。
- **某个代币或 Stamp 值得购买**。StampDEX 展示身份和市场事实。决定由您作出，这里的任何内容都不是财务建议。
- **每项操作都已在主网上实际执行过**。在用有价值的资产信任某项操作之前，请先阅读[发布证据](/docs-stampdex/zh-cn/project/release-evidence/)。

## 报告问题

- **疑似安全问题**：发送邮件至 `legal@bitcoinuniverse.io`。请不要公开提交 issue。
- **其他任何问题**：提交 [GitHub issue](https://github.com/bitcoinuniverseio/stampdex/issues)。
- **本文档中的错误**：请参阅[参与贡献](/docs-stampdex/zh-cn/project/contributing/)。

## 相关内容

- [您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)
- [恢复](/docs-stampdex/zh-cn/concepts/recovery/)
- [钱包](/docs-stampdex/zh-cn/reference/wallets/)
