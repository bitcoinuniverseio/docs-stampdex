---
title: 市场数据 API
description: "StampDEX API 的 SRC-20 市场数据：代币列表、价格历史、成交、费率、部署解析路由，以及每一行附带的来源映射。"
source:
  path: market controller and market aggregation util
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

基础路径：`/api/v1/market`。

## 路由

| 方法 | 路径 | 返回内容 |
| --- | --- | --- |
| GET | `/overview` | 整个市场的概要 |
| GET | `/tokens` | 代币索引：Stamp 索引与 StampDEX 订单簿的合并结果 |
| GET | `/tokens/priced` | 更快的数据流，只含有实时交易价格的代币 |
| GET | `/tokens/:tick` | 单个代币的详情 |
| GET | `/tokens/:tick/context` | 代币的上下文信息，包括订单簿 |
| GET | `/tokens/:tick/prices` | 已记录的价格历史 |
| GET | `/tokens/:tick/trades` | 近期成交 |
| GET | `/tokens/:tick/activity` | 单个代币的活动 |
| POST | `/tokens/prices` | 一次请求获取一组代码的价格 |
| GET | `/deployments/:tick` | 使用某个代码的所有部署 |
| GET | `/deployments/tx/:deployTx` | 某笔交易对应的部署 |
| GET | `/fees` | 推荐的比特币费率 |

## 参数

| 参数 | 适用路由 | 范围 |
| --- | --- | --- |
| `page` | `/tokens`、`/tokens/priced`、`/tokens/:tick/activity` | 从 1 开始 |
| `limit` | `/tokens` | 最大 500。0 表示返回所有行 |
| `limit` | `/tokens/priced` | 最大 500 |
| `limit` | `/tokens/:tick/prices` | 最大 500，默认 200 |
| `limit` | `/tokens/:tick/trades` | 默认 50 |

代码均为大写。API 会把您发送的内容转成大写。查询未知代码会返回空结果，而不是错误。

## 示例

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/tokens/KEVIN"
```

## 如何解读这些数字

- 每一行都带有 `sources` 对象，写明每个数字的来源：`stampchain`、`stampdex` 或 `none`。请参阅[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)。
- 每一行都带有 `deploy_tx`、`deploy_block`、`deploy_time` 和 `creator`。有来源报告了部署时，`sources.identity` 为 `stampchain`；没有来源报告时为 `none`。在后一种情况下，`deploy_tx` 为 null，并且绝不会用代码来顶替它。
- `mint_progress` 是已铸造供应量占最大供应量的百分比。
- `total_minted` 和 `max_supply` 是字符串，因此极大的供应量也不会丢失精度。
- 值为 null 或缺失，表示来源没有给出答案。它绝不会被替换为 0。
- 高于 21,000,000 BTC 的市值会报告为未知，而不是照搬。
- 挂单价格来自真实的已签名挂单。如果已存储挂单的单价与总价矛盾，它会被排除在订单簿之外，而不是以错误价格显示。

## 部署解析

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/KEVIN"
```

响应中的 `resolution` 为 `single`、`ambiguous`、`unknown` 或 `unavailable` 之一，此外还有 `source`、`source_available`、`observed_at` 和 `deployments` 数组。数组的每一项都包含 `tick`、`deploy_tx`、`deploy_block`、`deploy_time`、`creator`、`max_supply` 和 `mint_limit`。

反向查询：

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/deployments/tx/23765f9bc6b87e078b1f93ed213f90b9004998336575f726e46f34ddbea5e5f3"
```

它返回 `found` 和对应的部署。如果传入的值不是 64 个十六进制字符，会直接返回 HTTP 400，而不会去搜索。

## 费率

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/market/fees"
```

共五档：最快、半小时、一小时、经济和最低。如果任何一档缺失或不是数字，整个响应都会被拒绝并返回 HTTP 502。绝不会提供不完整的费率数据。请参阅[费用](/docs-stampdex/zh-cn/reference/fees/)。

## 常见失败

| 状态码 | 含义 |
| --- | --- |
| 400 | 参数格式错误，例如交易 id 不是 64 个十六进制字符 |
| 429 | 超出频率限制。请参阅[频率限制](/docs-stampdex/zh-cn/api/rate-limits/) |
| 502 | 上游节点返回的费用估算未通过校验 |

## 相关内容

- [市场数据](/docs-stampdex/zh-cn/concepts/market-data/)
- [部署身份](/docs-stampdex/zh-cn/concepts/deployment-identity/)
