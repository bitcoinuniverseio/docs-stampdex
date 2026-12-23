---
title: 数据新鲜度
description: StampDEX 上的数字可能比实时情况落后多少，状态端点会报告什么，以及对于数据滞后，Universe 强制执行什么、不强制执行什么。
source:
  path: indexer status service, cache key constants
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

这里的每个数字都有时效。本页说明它最多可能有多旧，以及如何查明。

## 滞后报告

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/status
```

响应会比较索引的最新区块与比特币链顶端，报告相差的区块数，并附上通俗的文字摘要。

| 滞后 | 报告的新鲜度 |
| --- | --- |
| 不超过 2 个区块 | `ok` |
| 不超过 12 个区块 | `stale` |
| 超过 12 个区块 | `delayed` |
| 无法读取 | `missing` |

这些阈值是 StampDEX 自己的报告标准。它们只描述数字，不会拦截数字。

## Universe 不强制执行什么

对于两个协议，生态系统注册表都记录了：

> Universe 不强制执行 StampDEX 与链之间的滞后阈值。

关于确认策略：

> 确认策略委托给 StampDEX 和 Counterparty。
> 确认策略委托给 StampDEX 的成交流程。

合起来看：Universe 这一层不会因为某个数字太旧而拒绝向您显示，也不会设定确认深度。由交易场所决定，也由交易场所报告。您可以用状态端点来核查。

## 缓存时长

由于服务器端有缓存，即使索引读数是最新的，到您这里也可能稍有延迟。您应当按以下范围估计：

| 内容 | 通常的缓存时长 |
| --- | --- |
| 余额 | 约 20 秒 |
| Stamps 市场概览和排名 | 20 秒 |
| 转账、单枚 Stamp、Stamp 列表、搜索 | 30 至 60 秒 |
| 代币列表和单个代币 | 60 秒 |
| 费率 | 60 秒 |
| 发现页精选 | 60 秒 |
| 合集 | 约 2 分钟 |
| 全市场汇总 | 约 5 分钟 |

轮询得比缓存更快，只会得到相同的答案。如果您正在基于 API 开发，请在您那一侧也做缓存。见[速率限制](/docs-stampdex/zh-cn/api/rate-limits/)。

## 费率要么全有，要么全无

费率估算分为五档。只要有任何一档缺失或不是数字，整个响应就会被拒绝，并返回错误。从不提供不完整的费率数据，因为残缺的费率表会诱使人按一个没有人报出的费率构建交易。

## 过时的读数是什么样子

索引滞后时，StampDEX 会显示它已有的读数及其时效，而不会假装它们是最新的。数字不会因为旧了就悄悄变成未知，也不会因为显示出来就悄悄变成最新。

## 相关内容

- [数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)
- [状态与版本](/docs-stampdex/zh-cn/api/status/)
- [市场数据](/docs-stampdex/zh-cn/concepts/market-data/)
