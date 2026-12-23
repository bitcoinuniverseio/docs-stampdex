---
title: 订单数据 API
description: "通过 StampDEX API 读取和创建 SRC-20 挂单，每个写操作所需的钱包挑战，以及订单返回的字段。"
source:
  path: orders controller, order response shape, wallet action challenge service
  verified: "2026-09-01"
contentType: reference
audiences: [traders, collectors, developers]
products: [src20, stamps]
protocols: [src20, stamps, bitcoin]
difficulty: intro
estimatedMinutes: 5
lifecycle: stable
releaseStatus: preview
lastReviewedBy: docs-stampdex maintainers
---

基础路径：`/api/v1/orders`。

读取路由是开放的。写入路由会构建必须由您的钱包签名的交易；没有您的签名，任何资产都不会移动。

目前还没有使用真实钱包的测试记录覆盖本页内容。

## 候选版本的执行响应

GET /api/v1/orders/:id 新增 executionSummary 第 1 版，包含 orderId，带完整限定的 chain/network/protocol/deployTx/tick，status，currentStep，观测到的 payment/tokenTransfer/delivery，来源新鲜度，fundsLocation，nextAction 和 completionVerified。未知的观测值保持为 null。仅凭历史上的 Filled 状态，不能证明当前已经完成。响应不包含 WIF、原始签名载荷和授权材料。

新挂单会把确切的部署绑定到经过验证的第一方来源。批量结果会保留每个订单、身份、锁定、付款关联、状态和结构化错误。确认失败时，已知的付款仍会与订单保持关联。重试前请先核对同一个订单；不要仅凭浏览器的提示再次付款。

## 授权写操作

每个写操作都需要一次性操作挑战（challenge）。

1. 向 `POST /api/v1/orders/challenges` 发送钱包地址、操作 id，以及您打算发送的确切请求。服务器会规范化该请求，并直接拒绝未知字段。
2. 它返回挑战 id、nonce、一条消息和过期时间。
3. 您的钱包对这条消息签名。消息写明操作、您的地址、规范化请求的哈希、nonce 和过期时间。
4. 发送写操作请求时带上四个请求头：钱包地址、签名、挑战 id 和 nonce。

挑战的有效期为五分钟，绑定到一个操作和一个请求体，并且只能使用一次。签名后更改请求体会使其失效。

## 路由

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/` | 列出订单 |
| GET | `/:id` | 单个订单的详情 |
| POST | `/challenges` | 请求操作挑战 |
| POST | `/ensure-dust-utxo` | 卖方没有粉尘输出时，构建一笔创建粉尘输出的交易 |
| POST | `/prepare-listing` | 构建挂单交易和托管地址 |
| POST | `/` | 将已签名的草稿最终确定为开放挂单 |
| DELETE | `/:id` | 取消挂单 |
| POST | `/:id/reprice` | 用新价格的挂单替换开放挂单 |
| POST | `/:id/repair` | 重建锚点已被花费的挂单 |
| POST | `/:id/split` | 将一个挂单拆分成多份 |
| POST | `/split/finalize` | 以原子方式最终确定一个拆分组 |
| POST | `/:id/fill` | 开始购买并获取付款说明 |
| POST | `/:id/confirm-payment` | 报告付款交易 id |
| POST | `/:id/release` | 归还您不打算使用的锁定 |
| POST | `/bulk-fill` | 在一笔交易中开始多笔购买 |
| POST | `/bulk-confirm-payment` | 确认多笔付款 |
| GET | `/:id/diagnosis` | 您的某个挂单为什么无法成交 |
| GET | `/seller/:sellerAddress/optimizer` | 面向卖方的挂单分析 |

最后两个路由需要只读范围的钱包证明，而不是操作挑战。

批量路由最多接受 20 个订单 id。拆分可分为 2 到 10 份，各份数量之和必须等于原数量。

## 查询订单列表

```bash frame=none
curl "https://stamp.api.bitcoinuniverse.io/api/v1/orders?tick=SEX&status=open"
```

| 参数 | 含义 |
| --- | --- |
| `tick` | 按代码筛选 |
| `status` | [订单状态](/docs-stampdex/zh-cn/reference/order-states/)之一 |
| `walletAddress` | 只看某个地址 |
| `page` | 从 1 开始，默认 1 |
| `limit` | 1 到 100，默认 20 |

响应格式为 `{ "data": [...], "total": n }`。

开放订单如下所示，部分字段已省略：

```json
{
  "id": "71933438-5fe7-424c-85cf-9ee52d22556d",
  "tick": "SEX",
  "amount": "10000",
  "priceSatsPerToken": "46",
  "totalPriceSats": "460000",
  "sellerAddress": "bc1q69m...",
  "status": "open"
}
```

`priceSatsPerToken * amount` 始终等于 `totalPriceSats`。如果单价与总价矛盾，API 会拒绝提供该价格。

## 订单绝不会返回的内容

任何路由都绝不会返回托管私钥、已签名挂单交易的十六进制数据和结算交易的十六进制数据。它们以加密形式存放在服务器端，并在草稿过期时丢弃。

## 常见失败

| 状态码 | 您可能看到的消息 | 含义 |
| --- | --- | --- |
| 401 | "Wallet action challenge is invalid or expired" | 挑战无效或已过期：它超过了五分钟有效期，或者已被使用 |
| 401 | "Wallet action signature is invalid" | 签名无效：该签名无法通过该地址的验证 |
| 401 | "Wallet does not own this order" | 该订单不属于此钱包：您正在以另一个地址操作 |
| 400 | "Order action request has invalid fields" | 请求字段无效：请求体包含该操作不接受的字段 |
| 400 | "Minimum total payment is 2000 sats" | 付款总额未达最低要求：挂单总价低于下限 |
| 400 | "signedListingPsbtHex does not match the prepared listing transaction" | 签名的内容与准备好的挂单交易不一致 |
| 404 | "Order not found" | 没有这个订单 |
| 409 | "This item is currently being purchased by another buyer" | 另一位买方正在购买：锁定在别人手中 |
| 409 | "Order already has a payment confirmation in progress" | 已有一个付款确认正在处理 |
| 410 | "Order has expired" | 订单已过期：挂单或锁定已超时 |

面向用户的完整说明请参阅[订单生命周期](/docs-stampdex/zh-cn/concepts/order-lifecycle/)和[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 相关内容

- [订单状态](/docs-stampdex/zh-cn/reference/order-states/)
- [您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)
- [调用示例](/docs-stampdex/zh-cn/api/examples/)
