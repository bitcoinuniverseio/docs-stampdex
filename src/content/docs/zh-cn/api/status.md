---
title: 状态与版本 API
description: "StampDEX 的健康状态、版本、索引新鲜度和单笔交易真实进度接口，每个字段的含义，以及如何查看为您服务的是哪个提交。"
source:
  path: health controller, version controller, indexer truth service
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

有了这些接口，您永远不必仅凭信任来接受关于 StampDEX 的说法。

## 为您服务的是哪个提交

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/version
```

返回应用版本、发布 id、git 提交、运行时、构建时间戳，以及依赖锁文件的哈希。无法记录的值会显示为字面字符串 `unrecorded`，而不会被省略或伪造。

发布标识符以日期为基础，格式如 `v2026.08.31.1`；运行时发布 id 则由构建时间戳和短提交号组成。

这就回答了“这份文档说的是哪个版本”。请参阅[发布证据](/docs-stampdex/zh-cn/project/release-evidence/)。

## 服务是否正常

| 路径 | 回答的问题 |
| --- | --- |
| `/api/live` | 进程是否存活 |
| `/api/health` | 是否已准备好提供服务，包括数据库。未就绪时返回 HTTP 503 |
| `/api/health/deep` | 更完整的诊断，包括上游来源。有频率限制 |

健康状态响应包含架构版本、探测类型、布尔值 `ok`、机器可读的状态，以及具名的检查项。它们始终带有 `Cache-Control:
no-store`，因此您读到的是此刻的状态，而不是缓存下来的状态。

## 索引有多新

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/status
```

| 字段 | 说明什么 |
| --- | --- |
| `generatedAt` | 该响应的生成时间 |
| `status` | 总体结论 |
| `mempool` | 比特币数据源是否可达、其链顶高度和名称 |
| `stampchain` | 索引是否可达、最新区块、落后的区块数、新鲜度用词、来源、运营方，以及各类数据的来源 |
| `backend` | 应用本身是否健康 |
| `summary` | 用一句直白的话给出同样的答案，并写明来源 |

状态值有 `ok`、`stale`、`delayed`、`pending`、`missing` 和 `error`。新鲜度阈值请参阅[新鲜度](/docs-stampdex/zh-cn/concepts/freshness/)。

只有当所有 Stamp 来源都是 Universe 主机时，`operator` 才为 `universe`。否则为 `external`，目前就是这个值。

## 某笔交易到了哪一步

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/tx/TXID
```

通过五个步骤追踪一笔交易：`signed`、`broadcast`、`mempool`、`confirmed`、`indexed`。每一步都包含状态、是否完成、详情字符串、相关的区块高度，以及时间戳。

订单版本以同样的格式回答整个订单的情况：

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/orders/ORDER_ID
```

当订单看起来卡住时，请使用这个接口。它会告诉您五个步骤中哪些真正发生了。请参阅[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 相关内容

- [新鲜度](/docs-stampdex/zh-cn/concepts/freshness/)
- [数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)
- [发布证据](/docs-stampdex/zh-cn/project/release-evidence/)
