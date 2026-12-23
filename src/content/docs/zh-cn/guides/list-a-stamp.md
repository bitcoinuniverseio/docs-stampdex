---
title: 上架和下架 Stamp
description: 如何通过 Counterparty 分发器出售 Bitcoin Stamp、如何将其下架，以及为什么关闭分发器需要冷却期。
source:
  path: stamps compose dispenser open and close routes, wallet capability table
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

**适合**：拥有受支持钱包的 Stamp 所有者。
**目标**：开启一个以您设定的价格持有您的 Stamp 的 Counterparty 分发器，或者再次关闭该分发器。

**安全**：开启分发器会在 Counterparty 协议下，把 Stamp 托管在您自己的地址上。StampDEX 从不持有它。关闭分发器不会立即归还 Stamp，因为 Counterparty 强制执行冷却期。

## 开始之前

请确认您的钱包可以执行此操作。在 StampDEX 上，开启和关闭分发器**尚未**通过任何钱包端到端跑通，而且 Leather、Xverse 和 OKX Wallet 没有提供执行该操作的功能，因此 StampDEX 对这三个钱包隐藏该操作，而不是显示一个会失败的按钮。Universe Wallet 和 UniSat 可以使用该操作，屏幕上会注明上述提醒。请参阅[钱包](/docs-stampdex/zh-cn/reference/wallets/)。

在依赖此功能处理任何有价值的资产之前，请先阅读[发布证据](/docs-stampdex/zh-cn/project/release-evidence/)。交易构建程序已经存在，并经过单元测试；但尚无受控主网运行的记录。

## 上架步骤

1. **打开 Stamp 页面**，即您所拥有的那枚 Stamp 的页面。
2. **开启分发器**。设置要托管的数量和以 sat 计的标价。
3. **审查交易**。交易由 StampDEX 构建，然后在您的钱包中签名。
4. 交易确认后，分发器即开启，Stamp 以您的标价上架。

## 下架步骤

1. 从 Stamp 页面或您的分发器列表中找到您的分发器。
2. 选择关闭它。StampDEX 会构建关闭交易。
3. 签名，然后等待确认。

## 预期结果

**上架**：Stamp 页面上出现一个开启的分发器，显示您的标价和剩余数量。
**下架**：分发器状态变为已关闭。冷却期结束后，Stamp 才会返回您的可用余额，这会晚一些。

## 如何核实

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/STAMP_ID/dispensers"
```

您的分发器会连同其状态和 `give_remaining` 一起出现。您也可以读取某个地址运营的所有分发器：

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/wallet/ADDRESS/dispensers"
```

## 直白说明冷却期

关闭分发器不会立即退回被托管的 Stamp。Counterparty 强制执行关闭延迟，因此您刚刚下架的 Stamp 会一直处于托管状态，直到关闭最终完成。在此期间，您不能发送它，也不能用它开启新的分发器。

这是协议的行为，不是 StampDEX 的政策，交易市场这一层没有任何办法缩短它。

## 常见失败状态

| 您看到的 | 发生了什么 | 该怎么做 |
| --- | --- | --- |
| 没有提供开启或关闭操作 | 您的钱包无法在这里执行该操作 | 使用可以执行的钱包。请参阅[钱包](/docs-stampdex/zh-cn/reference/wallets/) |
| "sellerAddress, cpid, giveQuantity, and satoshiRate are required"（必须提供 sellerAddress、cpid、giveQuantity 和 satoshiRate） | 请求中缺少某个字段 | 填写表单中的每个字段 |
| "must be a Bitcoin transaction hash"（必须是比特币交易哈希） | 分发器 ID 格式有误 | 重新复制分发器交易哈希 |
| 没有可签名的交易，而是显示警告 | 无法恢复输入数据，因此系统没有提供这笔无法检查的交易 | 稍后重试。这种拒绝是有意为之 |
| 关闭后 Stamp 仍处于托管状态 | Counterparty 冷却期尚未结束 | 请等待。没有任何损失 |

## 恢复途径

关闭交易一旦确认，冷却期过后 Stamp 总会回到您的控制之下。没有由 StampDEX 持有的状态需要恢复，因为从来就没有过。

## 相关内容

- [Bitcoin Stamps](/docs-stampdex/zh-cn/concepts/bitcoin-stamps/)
- [更改挂单价格](/docs-stampdex/zh-cn/guides/change-a-listing-price/)
- [您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)
