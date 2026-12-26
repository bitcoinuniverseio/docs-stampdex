---
title: API 请求频率限制
description: "StampDEX API 的请求限制：哪些路由比每分钟 300 次的默认值更严格，哪些路由不受限制，以及如何避免超限。"
source:
  path: throttler configuration and per-route throttle decorators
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

## 默认限制

**每分钟 300 次请求。** 超出后返回 HTTP 429。

## 更严格的限制

有些路由的处理成本更高，或者会访问网络，因此有自己的限制。以下均为每分钟次数。

| 限制 | 路由类型 |
| --- | --- |
| 120 | 批量查询 Stamp 详情 |
| 30 | 批量查询代币价格 |
| 20 | 所有挑战请求、深度健康检查、生态系统健康检查，以及批量查询 Counterparty 分发器 |
| 10 | 通过子交易为父交易付费来提高费用，以及准备原子报价 |
| 6 | 提醒扫描 |
| 5 | 广播交易，以及重新广播交易 |

规律是一致的：普通读取很宽松，批量读取适中，凡是签名、广播或签发挑战的操作都有意放慢。

## 不受限制的路由

媒体路由不计入任何限制：

- Stamp 原始字节
- Stamp 预览图和缩略图
- 代币标志

它们可以缓存，并且按内容寻址。请参阅[媒体接口](/docs-stampdex/zh-cn/api/media/)。

## 如何避免超限

**在您这边做缓存。** 服务器端缓存已经把大多数响应保留 20 秒到几分钟，因此轮询得更快只会拿到相同的字节，白白消耗您的额度。请参阅[新鲜度](/docs-stampdex/zh-cn/concepts/freshness/)。

**有批量路由时就用批量路由。** Stamp 详情一次最多可传 24 个 id，代币价格可传一组代码。两次批量请求胜过四十次单独请求。

**对媒体使用条件请求。** 预览图支持 `If-None-Match`，并会返回 304。

**只请求您需要的内容。** 代币列表的 `limit` 最大为 500。全部拉取再在客户端筛选，是代价更高的做法。

## 收到 429 时怎么办

等一分钟，然后放慢速度。限制按分钟计算，不是滚动累加的惩罚，所以暂停一下就会解除。立即循环重试只会让您一直卡在上限。

## 相关内容

- [API 快速入门](/docs-stampdex/zh-cn/api/quickstart/)
- [调用示例](/docs-stampdex/zh-cn/api/examples/)
