---
title: 部署身份
description: StampDEX 在向您显示市场之前，如何把一个 SRC-20 代码解析到唯一的一个部署，以及它可能给出的四种答案。
source:
  path: deployment resolution, market deployments endpoints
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

部署是创建一个 SRC-20 代币的交易，其中写明了它的规则、最大供应量和铸造上限。这笔交易的哈希就是代币的身份。代码只是一个标签。

## 地址的形式

```
https://stampdex.fun/trade/src20/KEVIN/23765f9bc6b87e078b1f93ed213f90b9004998336575f726e46f34ddbea5e5f3
```

代码加部署交易。**Copy link**（复制链接）给您的就是这个链接，标签页标题和分享卡片描述的是它，点击市场中的一行打开的也是它。

有两种较短的形式会解析到它：

| 形式 | StampDEX 的处理 |
| --- | --- |
| `/trade/src20/KEVIN` | 先解析代码，再显示市场 |
| `/trade/src20/by-tx/<deploy transaction>` | 查找该交易，并把 URL 替换为完整形式 |

## “是哪个部署”的四种答案

部署端点在 `resolution` 字段中给出答案，网站的检查关卡以它为准：

| `resolution` | 含义 | 您会看到什么 |
| --- | --- | --- |
| `single` | 恰好有一个部署使用该代码 | 市场，使用完整 URL |
| `ambiguous` | 有多个部署使用该代码 | 每个部署及其交易、区块和创建者。在您选定之前不显示市场 |
| `unknown` | 索引已回答，其中没有该代码的部署 | 没有可定价的，也没有可交易的 |
| `unavailable` | 索引没有回答 | 重试选项。不显示市场 |

`unknown` 和 `unavailable` 是不同的答案，绝不会把其中一个显示成另一个。前者表示没有人部署过这个代码。后者表示 StampDEX 没能问到。

## 自行读取

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/KEVIN"
```

响应包含 `resolution`、`source`、`source_available`、`observed_at` 和一个 `deployments` 数组。每个条目都列出 `tick`、`deploy_tx`、`deploy_block`、`deploy_time`、`creator`、`max_supply` 和 `mint_limit`。

反过来，从交易查代币：

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/tx/23765f9bc6b87e078b1f93ed213f90b9004998336575f726e46f34ddbea5e5f3"
```

它会返回 `found` 和该部署。如果输入的值不是 64 个十六进制字符，会被直接拒绝，而不会拿去搜索。

## 为什么要有这道关卡

如果 StampDEX 还没有把一个代码解析到唯一的部署，您就不能凭它购买、出售或签署任何东西。在有歧义的代码下显示市场，等于在交易一个没有说清楚的东西。

## 相关内容

- [资产身份](/docs-stampdex/zh-cn/concepts/asset-identity/)
- [代币页面](/docs-stampdex/zh-cn/guides/token-pages/)
- [市场端点](/docs-stampdex/zh-cn/api/market/)
