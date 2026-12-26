---
title: API 调用示例
description: "可直接运行的 StampDEX 公开只读 API 完整示例，每个示例都说明它做什么、会返回什么，以及如何如实解读结果。"
source:
  path: public read routes across market, stamps, orders, indexer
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

这里的每条命令都是公开的只读请求。它们都不需要密钥、账户或签名，也都无法转移任何资产。

## 查找某个代币最便宜的挂单

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/orders?tick=KEVIN&status=open&limit=1"
```

开放订单簿按单价从低到高排序，因此第一行就是您实际可以成交的地板价。返回格式为 `{ "data": [ ... ], "total": n }`。`data` 数组为空表示没有挂单，这与地板价为零是两回事。

## 比较订单簿地板价与索引价格

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/market/tokens/KEVIN"
```

请把 `floor_price` 与 `sources.price` 放在一起看。如果 `sources.price` 是 `stampdex`，地板价就是您可以在这里成交的挂单。如果是 `stampchain`，它是从索引读取的价格，在本平台上没有对应的订单。如果是 `none`，则完全没有价格，该字段为未知。

## 交易前检查代码是否有歧义

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/KEVIN"
```

请看 `resolution`。只有 `single` 表示该代码对应唯一一个代币。`ambiguous` 表示有两个或更多部署使用该代码，您必须自己选择。`unknown` 表示没有人部署过它。`unavailable` 表示索引没有响应，这不等于没有人部署过它。

## 把交易 id 转换成代币

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/tx/23765f9bc6b87e078b1f93ed213f90b9004998336575f726e46f34ddbea5e5f3"
```

返回 `found` 和一个 `deployment`。只要不是 64 个十六进制字符，就会返回 HTTP 400，而不是空的搜索结果。

## 查看某个地址持有什么

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/wallet/ADDRESS/portfolio"
```

返回任意比特币地址的公开链上数据和市场数据。整个过程不涉及钱包连接，这里也没有任何信息会告诉您谁控制该地址。

## 一次请求获取多个 Stamp

```bash frame=none
curl -s -X POST "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/details" \
  -H "Content-Type: application/json" \
  -d '{"stampIds": [1472320, 1472321, 1472322]}'
```

每次请求最多 24 个 id。超出则返回 HTTP 400；数量更多时请分成多次请求。该路由有自己的、更低的频率限制。

## 查找购买某个 Stamp 的最便宜方式

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/1472320/best-dispenser"
```

返回仍有库存的最便宜的开放 Counterparty 分发器。请把 `sourceAvailable` 与分发器一起看：分发器为 null 且 `sourceAvailable: false`，表示无法查询，而不是没有东西在售。

## 获取缩略图而不是完整图像

```bash frame=none
curl -s -o thumb.webp \
  "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/1472320/preview?w=320"
```

大小为三到四十 KB，而不是六十到九百 KB。媒体路由不计入频率限制。

## 查询索引落后多少

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/indexer/status"
```

请看 `stampchain.lagBlocks` 和 `summary`。`stampchain.operator` 会告诉您索引是由 Universe 主机还是第三方运行。目前是第三方，该字段也如实这样写。

## 查明某个订单的实际进度

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/indexer/orders/ORDER_ID"
```

共五个步骤，每步都有状态：已签名、已广播、进入内存池、已确认、已索引。如果某个订单看起来卡住了，这是判断它是否真的停下、停在哪一步的最快方法。

## 查看为您服务的是哪个提交

```bash frame=none
curl -s "https://stamp.api.bitcoinuniverse.io/api/version"
```

返回响应您请求的代码的提交、发布 id 和构建时间戳。

## 礼貌的轮询循环

```bash frame=none
while true; do
  curl -s "https://stamp.api.bitcoinuniverse.io/api/v1/market/tokens?limit=100" \
    -H "Accept-Encoding: gzip" --compressed -o board.json
  sleep 60
done
```

六十秒与该路由的服务器端缓存时间一致，轮询再快也只会拿到相同的字节，白白消耗您的请求额度。请参阅[频率限制](/docs-stampdex/zh-cn/api/rate-limits/)。

## 相关内容

- [API 快速入门](/docs-stampdex/zh-cn/api/quickstart/)
- [市场接口](/docs-stampdex/zh-cn/api/market/)
- [订单接口](/docs-stampdex/zh-cn/api/orders/)
