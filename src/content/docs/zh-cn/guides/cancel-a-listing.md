---
title: 取消挂单
description: 如何把 SRC-20 挂单从 StampDEX 订单簿上撤下、为什么取消需要您的签名、什么情况下会被拒绝，以及之后代币会怎样。
source:
  path: orders cancel route, wallet action challenge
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

**适合**：有有效挂单的卖方。
**目标**：挂单从订单簿上撤下。

**安全**：取消挂单需要您的签名。其他任何人都无法取消您的挂单，没有您的签名，StampDEX 也无法替您取消。

## 准备工作

- 已连接创建该挂单的钱包。
- 该挂单必须尚未有付款。

## 步骤

1. 打开您的[投资组合](/docs-stampdex/zh-cn/guides/portfolio/)或代币页面，找到该挂单。
2. 选择取消。
3. 您的钱包会要求您签署一条简短消息。这是一次性操作质询：它写明操作、您的地址以及该请求确切内容的哈希，并且只能使用一次。请参阅[签名前审查 PSBT](/docs-stampdex/zh-cn/guides/psbt-review/)。
4. 订单变为 **Cancelled**（已取消），并从订单簿上移除。

## 预期结果

该挂单从订单簿和您的未完成订单中消失。代币从未离开您的钱包，因此无需退回任何东西，也没有网络费。

## 如何核实

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/orders/ORDER_ID"
```

`status` 的值为 `cancelled`。

## 取消被拒绝的情况

| 您看到的 | 发生了什么 | 该怎么做 |
| --- | --- | --- |
| "Order already has a payment transaction and cannot be cancelled"（订单已有付款交易，无法取消） | 已有买方付款 | 无需处理。订单现在由结算接管。请关注它变为 Filled（已成交） |
| "Order already has a payment transaction; settlement owns it now"（订单已有付款交易，现在由结算接管） | 同样的情况，只是在较晚的阶段提示 | 关注该订单 |
| "Order could not be cancelled, payment may have been submitted"（无法取消订单，付款可能已提交） | 在您取消期间有付款到达 | 刷新订单并查看其状态 |
| "Wallet does not own this order"（该钱包不拥有此订单） | 您连接的是另一个地址 | 连接创建该挂单的钱包 |
| "Wallet action challenge is invalid or expired"（钱包操作质询无效或已过期） | 质询超过了五分钟的有效期 | 重试。没有任何东西卡住 |

## 恢复途径

当取消与付款同时发生时，系统会有意以付款为准：已经投入 BTC 的买方不会落得一个被取消的订单。如果发生这种情况，交易会正常完成，您也会收到付款。

## 相关内容

- [更改挂单价格](/docs-stampdex/zh-cn/guides/change-a-listing-price/)
- [订单生命周期](/docs-stampdex/zh-cn/concepts/order-lifecycle/)
