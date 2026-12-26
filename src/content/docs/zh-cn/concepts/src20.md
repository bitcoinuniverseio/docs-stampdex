---
title: SRC-20
description: SRC-20 是什么，代币如何部署和铸造，以及由三笔交易组成的挂单流程如何让交易在比特币上完成。
source:
  path: src20 marketplace service, src20 PSBT service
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

SRC-20 是建立在 Bitcoin Stamps 之上的代币标准。代币的部署、铸造和转账都是 Stamp 交易，由索引读取这些交易来得知谁持有什么。

由于账本是从 Stamp 交易推导出来的，而不是来自智能合约，SRC-20 交易无法成为单笔的原子互换。下面的一切都由这个事实决定。

## 代币事实

| 事实 | 含义 |
| --- | --- |
| 代码 | 简短的名称，例如 KEVIN。它不是身份 |
| 部署交易 | 创建该代币的交易。这才是身份 |
| 部署区块和时间 | 部署发生的时间 |
| 创建者 | 进行部署的地址 |
| 最大供应量和已铸造供应量 | 两者合起来得出铸造进度 |
| 铸造上限 | 单次铸造最多可以领取的数量 |
| 持有者 | 持有余额的地址，来自索引 |

两个代币可以使用相同的代码。StampDEX 从不合并它们。见[部署身份](/docs-stampdex/zh-cn/concepts/deployment-identity/)。

## 三笔交易的挂单流程

在 StampDEX 上出售 SRC-20 需要三笔比特币交易，顺序如下。

| | 它做什么 | 谁签名 |
| --- | --- | --- |
| **TX1** | 买方把准确总额的 BTC 发送到该挂单专用的地址 | 买方 |
| **TX2** | 把卖方的代币转入该挂单专用的托管，由 TX1 提供资金 | 卖方在挂单时已预先签署自己的输入；StampDEX 签署提供资金的输入 |
| **TX3** | 把代币交付给买方，向卖方付款，并支付服务费 | StampDEX，使用托管密钥 |

卖方在 TX2 中的输入，是在创建挂单的那一刻用 `SIGHASH_ALL | ANYONECANPAY` 签署的。这个签名只约束卖方履行自己这一侧，不涉及其他任何东西，因此挂单可以留在订单簿上，而不会锁住卖方钱包的其余部分。

每个挂单专用地址的托管密钥在服务器端生成，加密存储，任何 API 都不会返回它们，草稿过期时会被清空。

**这不是原子互换，StampDEX 也不会这样描述它。** 见[您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)。

## 挂单限制

| 规则 | 值 |
| --- | --- |
| 最低交易总额 | 2,000 sats |
| 数量和单价 | 正整数，且两者的乘积必须保持精确 |
| 锚定 UTXO | 卖方需要一个小额标记输出。如果您没有，StampDEX 会构建一个 |
| 未签名草稿的有效期 | 30 分钟 |
| 买方锁定的有效期 | 30 分钟 |

按 2,000 sat 的最低额成交时，每一方要支付 500 sats 的服务费，因为在这个规模下，每方的最低收费起主导作用。挂出任何小额挂单之前，请先阅读[费用](/docs-stampdex/zh-cn/reference/fees/)。

## SRC-20 不支持的操作

生态系统注册表把以下操作记录为不支持，并附有原因：

- `update-listing`：挂单必须先取消再重新挂出，因为没有实现原子式的挂单更新。
- `make-offer`、`accept-offer`、`sell`：这个市场界面没有可执行的报价流程。
- `reconcile`：这个界面没有对账的权限。

`cancel-offer` 和 `settle` 在 SRC-20 上受支持，在 Stamps 上不受支持。见[能做什么，不能做什么](/docs-stampdex/zh-cn/capabilities/)。

## 相关内容

- [购买 SRC-20](/docs-stampdex/zh-cn/guides/buy-src20/)
- [出售 SRC-20](/docs-stampdex/zh-cn/guides/sell-src20/)
- [订单生命周期](/docs-stampdex/zh-cn/concepts/order-lifecycle/)
