---
title: 出售 SRC-20
description: 如何在 StampDEX 上挂出 SRC-20 代币、签署挂单意味着什么承诺、需要多少费用、挂单期间如何管理，以及它可能被拒绝的每一种情况。
source:
  path: orders prepare-listing and finalize, listing PSBT fingerprint validation
  verified: "2026-09-01"
contentType: reference
audiences: [traders, collectors, developers]
products: [src20]
protocols: [src20, stamps, bitcoin]
difficulty: intro
estimatedMinutes: 5
lifecycle: stable
releaseStatus: live
lastReviewedBy: docs-stampdex maintainers
---

**适合**：拥有受支持钱包的持有者。
**目标**：在订单簿上以您指定的准确价格挂出有效挂单。

**安全**：在买方付款之前，您的代币一直留在您的钱包中。您的签名允许届时把代币转入托管。挂单期间请不要移动这些代币：如果移走，交易就无法完成。取消挂单需要您的签名，因此其他任何人都无法取消或更改您的挂单。

## 准备工作

- 一个持有这些代币的[受支持钱包](/docs-stampdex/zh-cn/reference/wallets/)。钱包表格列出了每个钱包在这里能做什么，以及哪些尚未有人测试。OKX Wallet 无法在这里挂单，StampDEX 会隐藏该操作。
- 少量 BTC，用于支付网络费。
- 以每个代币多少 sat 表示的价格，且总价至少为 2,000 sat。

## 步骤

1. **打开代币页面**，选择出售。
2. **设置数量和价格**。在签署任何内容之前，StampDEX 会展示由此得出的总价、1.5% 的卖方服务费（最低 500 sat）以及网络费。
3. **如果没有标记输出，请先提供一个**。挂单流程需要一个 548 sat 的小额锚定输出。如果您的钱包中没有，StampDEX 会先构建这笔交易，同样由您的钱包签名。
4. **签署挂单**。您的钱包会显示挂单交易。您的签名使用 `SIGHASH_ALL | ANYONECANPAY`，只覆盖您自己的输入，因此挂单留在订单簿上时，您钱包中的其余资产仍可自由使用。
5. **挂单生效**，价格就是您指定的准确价格。

StampDEX 会把已签名的交易与它所准备的交易的结构指纹进行核对，托管地址则从已存储的草稿中读取，而不是接受浏览器传来的地址。不匹配的交易会被拒绝，不会发布。

## 预期结果

一个状态为 **Open**（开放）的订单，在订单簿和您的[投资组合](/docs-stampdex/zh-cn/guides/portfolio/)中可见，数量和价格与您设置的一致。

## 如何核实

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/orders?tick=KEVIN&status=open"
```

您的挂单会出现在结果中，其 `sellerAddress` 与您的地址一致，且 `priceSatsPerToken * amount` 等于 `totalPriceSats`。

## 挂单有效期间

- **售出之前可随时取消**。需要您的签名。请参阅[取消挂单](/docs-stampdex/zh-cn/guides/cancel-a-listing/)。
- **您不能直接修改价格**。请参阅[更改挂单价格](/docs-stampdex/zh-cn/guides/change-a-listing-price/)。
- **买方锁定后不付款，不会让您付出任何代价**。锁定会在大约半小时内失效，挂单随后回到订单簿。
- **未签名的草稿会在 30 分钟后消失**。如果您准备好挂单后离开了，请重新准备。

## 售出时

买方付款，付款得到确认，余额得到核实，然后结算交付代币，并向您支付总价减去服务费后的金额。订单页面会列出每个状态和每个交易 ID。请参阅[结算生命周期](/docs-stampdex/zh-cn/concepts/settlement-lifecycle/)。

## 常见失败状态

| 您看到的 | 发生了什么 | 该怎么做 |
| --- | --- | --- |
| "Minimum total payment is 2000 sats"（总付款额低于最低要求） | 数量乘以价格低于下限 | 提高数量或价格 |
| "No stamp UTXO attached and no fallback dust UTXO (548 sats) available"（未附加 Stamp UTXO，也没有可用的备用粉尘 UTXO） | 您的钱包没有锚定输出，也无法构建一个 | 先让 StampDEX 构建粉尘输出，然后再挂单 |
| "Listing draft has expired"（挂单草稿已过期） | 从准备到签名超过了 30 分钟 | 重新准备挂单 |
| "signedListingPsbtHex does not match the prepared listing transaction"（signedListingPsbtHex 与准备好的挂单交易不匹配） | 所签署的内容不是所准备的内容 | 不要盲目重试。重新加载页面并从头开始，如果再次出现请报告 |
| "The listing anchor is spent or missing"（挂单锚定输出已被花费或缺失） | 您在别处花费了锚定输出 | 使用修复途径，或取消后重新挂单 |
| "Order already has a payment transaction and cannot be cancelled"（订单已有付款交易，无法取消） | 已有买方正在付款 | 让结算完成。交易正在进行，并没有卡住 |

## 恢复途径

如果挂单的锚定输出已被花费，或支撑它的余额已被转走，该挂单不会留在订单簿上浪费买方的时间：抵押检查在证明它无效时会将其移除，诊断路由会报告具体哪项条件未通过，而不是给出笼统的错误。请参阅[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 相关内容

- [取消挂单](/docs-stampdex/zh-cn/guides/cancel-a-listing/)
- [费用](/docs-stampdex/zh-cn/reference/fees/)
- [您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)
