---
title: Stamps 资产 API
description: "通过 StampDEX API 查询比特币 Stamps、合集、分发器和钱包持仓，包括如何区分没有在售与无法查询。"
source:
  path: stamps controller, collections controller, stamps market service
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

基础路径：`/api/v1`。

## Stamps

| 方法 | 路径 | 返回内容 |
| --- | --- | --- |
| GET | `/stamps` | Stamp 索引 |
| GET | `/stamps/search` | 按 `q` 搜索 Stamp |
| GET | `/stamps/:id` | 单个 Stamp 的详情 |
| POST | `/stamps/details` | 一次请求最多获取 24 个 Stamp 的详情，请求体为 `{ "stampIds": [...] }` |
| GET | `/stamps/balance/:address` | 某个钱包持有的 Stamp |
| GET | `/stamps/:id/holders` | 某个 Stamp 的持有者 |
| GET | `/stamps/:id/dispensers` | 某个 Stamp 的开放和已关闭的 Counterparty 分发器 |
| GET | `/stamps/:id/dispenses` | 已完成的分发 |
| GET | `/stamps/:id/best-dispenser` | 有库存的最便宜的开放分发器 |
| POST | `/stamps/best-dispensers` | 同上，用于一批 Stamp |
| GET | `/stamps/wallet/:address/dispensers` | 某个地址运营的所有分发器 |
| GET | `/stamps/market/overview` | 市场概览 |
| GET | `/stamps/market/rankings` | 挂单排名 |
| GET | `/stamps/discovery` | 发现页精选 |

`/stamps` 接受 `page` 和 `limit`，其中 `limit` 最大为 100。

## 合集

| 方法 | 路径 | 返回内容 |
| --- | --- | --- |
| GET | `/collections` | Stamp 合集。`includeMarketData=true` 会附上每个合集的缓存市场数据 |
| GET | `/collections/:id` | 单个合集的详情 |

## 示例

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/stamps?limit=1"
```

每一行 Stamp 都带有编号 `stamp`、Counterparty 资产 id `cpid`、创作者地址、供应量、是否已锁定、MIME 类型、交易哈希，以及文件哈希和大小。这些信息合在一起就是该 Stamp 的身份。请参阅[资产身份](/docs-stampdex/zh-cn/concepts/asset-identity/)。

## 最优分发器

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/1472320/best-dispenser"
```

返回仍有库存的最便宜的开放分发器，按要价从低到高选取。批量版本会为每个 Stamp 返回 `dispenser` 和 `sourceAvailable` 标志。这两者不是一回事：

| `sourceAvailable` | `dispenser` | 含义 |
| --- | --- | --- |
| `true` | 一个对象 | 有一个此价格的分发器 |
| `true` | `null` | 确实没有在售的 |
| `false` | `null` | 我们无法查询。请不要理解为没有在售的 |

## 市场数字

合集数字包括地板价、交易量、持有者、市值和挂单市值。汇总交易量会附带覆盖数，说明有多少个合集提供了数据，因此部分合计不会被误读为全部合计。汇总地板价是在报告了正数地板价的合集中取最小值。

## 常见失败

| 状态码 | 含义 |
| --- | --- |
| 400 | 批量查询 Stamp 详情时超过 24 个 id，或 id 格式错误 |
| 404 | 没有该 id 的 Stamp |
| 429 | 超出频率限制 |

## 相关内容

- [比特币 Stamps](/docs-stampdex/zh-cn/concepts/bitcoin-stamps/)
- [合集页面](/docs-stampdex/zh-cn/guides/collection-pages/)
- [媒体接口](/docs-stampdex/zh-cn/api/media/)
