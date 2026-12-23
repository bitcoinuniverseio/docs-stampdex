---
title: API 快速接入指南
description: "StampDEX 公开只读 API：基础 URL、第一个请求、哪些不需要密钥、哪些需要钱包签名，以及 CORS 对浏览器调用方的影响。"
source:
  path: backend API surface, app setup, throttler configuration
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

StampDEX API 提供的数据与网站显示的相同。读取路由不需要密钥，也不需要账户。

**基础 URL：** `https://stamp.api.bitcoinuniverse.io`

几乎所有路由都位于 `/api/v1/` 之下。健康状态和版本接口不带该前缀也能响应。

## 您的第一个请求

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/tokens?limit=2"
```

您会收到 JSON，其中的 `data` 数组包含 SRC-20 代币。每个代币都带有市场数字，以及一个 `sources` 对象，写明每个数字来自哪里：

```json
{
  "tick": "MSKK",
  "floor_price": 1,
  "holders": 19090,
  "mint_progress": 100,
  "sources": {
    "identity": "stampchain",
    "price": "stampchain",
    "volume": "stampchain",
    "holders": "stampchain",
    "listings": "none"
  }
}
```

来源没有给出答案的字段会缺失或为 null，绝不会是 0。请把 null 显示为未知。请参阅[未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)。

## 哪些不需要身份验证

[市场](/docs-stampdex/zh-cn/api/market/)、[Stamps](/docs-stampdex/zh-cn/api/stamps/)、[媒体](/docs-stampdex/zh-cn/api/media/)和[状态](/docs-stampdex/zh-cn/api/status/)页面上的所有内容，以及读取订单。

## 哪些需要钱包签名

没有 API 密钥，也没有账户。共有两种签名方案，都用来证明您控制某个比特币地址：

**只读范围证明**，用于少数仅限卖方的诊断接口，通过单个请求头发送。它是一条已签名的消息，写明范围、地址和签发时间，有效期为十分钟。

**一次性操作挑战（challenge）**，用于每个写操作。您请求一个挑战，钱包对返回的消息签名，然后您发送写操作请求，并带上四个请求头：地址、签名、挑战 id 和 nonce。挑战写明操作和确切请求体的哈希，五分钟后过期，并且只能使用一次。签名后更改请求体会使其失效。

写操作会构建必须由您的钱包签名的交易。没有您的签名，任何资产都不会移动。请参阅[订单接口](/docs-stampdex/zh-cn/api/orders/)。

## 从浏览器调用

跨源浏览器访问采用允许列表，并不对所有来源开放。服务器到服务器的调用可以正常工作；任意来源的页面则无法从 JSON API 获得跨源响应。Stamp 媒体路由是例外，它们向任意来源提供内容。

如果您在构建浏览器应用，请通过自己的后端代理 JSON API。

## 限制

- 每分钟 300 次请求，部分路由的限制更严格。请参阅[频率限制](/docs-stampdex/zh-cn/api/rate-limits/)。
- 媒体路由不计入限制。
- 如果您的客户端发送 `Accept-Encoding`，超过 1 KB 的 JSON 响应会被压缩。

## 健康状态与版本

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/version
```

返回确切的已部署提交、发布 id、运行时和构建时间戳。`/api/health` 报告进程和数据库是否就绪，数据库不可用时返回 HTTP 503。请参阅[状态与版本](/docs-stampdex/zh-cn/api/status/)。

## 接下来看什么

- [频率限制](/docs-stampdex/zh-cn/api/rate-limits/)
- [市场接口](/docs-stampdex/zh-cn/api/market/)
- [Stamps 接口](/docs-stampdex/zh-cn/api/stamps/)
- [订单接口](/docs-stampdex/zh-cn/api/orders/)
- [媒体接口](/docs-stampdex/zh-cn/api/media/)
- [调用示例](/docs-stampdex/zh-cn/api/examples/)
