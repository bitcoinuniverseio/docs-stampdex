---
title: Bitcoin Stamps
description: Bitcoin Stamp 是什么，它如何作为 Counterparty 资产发行，StampDEX 如何通过分发器交易它，以及哪些 Stamp 操作不受支持。
source:
  path: stamps module, stamp trading service, Counterparty compose routes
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

Bitcoin Stamps 把图像的字节存放在比特币交易里。图像不在某台可能消失的服务器上，而是在链本身，在每一份完整的比特币副本里。

这让 Stamp 具备收藏者看重的两个特性：它无法被更改，而且比特币存在多久，它就存在多久。Stamp 页面上显示的文件哈希，就是这些字节的哈希。

## Stamp 如何发行

Stamp 是一种 Counterparty 资产。它的身份是一组链上事实：

| 事实 | 它告诉您什么 |
| --- | --- |
| Stamp 编号 | 在 Stamp 索引中的位置 |
| `cpid` | Counterparty 资产 ID |
| 交易哈希 | 创建它的比特币交易 |
| 创建者地址 | 由谁发行 |
| 文件哈希和大小 | 确切的字节内容，以及有多少字节 |
| 供应量，以及发行是否已锁定 | 供应量为 1 且已锁定的 Stamp，永远是独一无二的一枚 |

合集是把多枚 Stamp 归为一组的人工整理元数据。成员关系来自合集索引，而不是来自链上，因此 StampDEX 会在页面上注明合集数据的来源。

## Stamp 如何交易

Stamp 通过 **Counterparty 分发器**（dispenser）交易。分发器是一种自动售卖合约：卖方在自己的地址上把资产托管进分发器，并设定要价。买方把这个数额的 BTC 发送到分发器地址，交易确认后，Counterparty 就会发放资产。

StampDEX 通过 Counterparty 的 compose API 构建发放交易，把它转换成您的钱包可以检查的 PSBT，并向您显示价格、分发器地址和各项费用。由您的钱包签名。

**Stamp 交易不涉及任何 StampDEX 托管。** Stamp 和付款在同一笔已确认的比特币交易中易手。见[您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)。

### StampDEX 拒绝做什么

如果无法恢复描述交易输入所需的 prevout（前序输出）数据，compose 调用不会返回 PSBT，而是返回一条警告。没有 prevout 的裸 Counterparty 交易，您的钱包既无法检查，也无法安全签名，因此不会作为可签名的交易提供给您。

您还可能遇到其他拒绝情况，每种都有各自的提示：从自己的分发器购买、分发器已不再开放、分发器已没有剩余、数量大于剩余供应量，以及分发器的价格无法获得。

### 关闭分发器有延迟

关闭分发器不会立即退回被托管的 Stamp。Counterparty 强制执行一段关闭冷却期，所以您刚下架的 Stamp 会一直处于托管中，直到关闭最终完成。请提前做好安排。见[挂单和下架 Stamp](/docs-stampdex/zh-cn/guides/list-a-stamp/)。

## Stamp 不支持的操作

生态系统注册表把以下操作记录为 Bitcoin Stamps 不支持，并附有原因：

- `update-listing`：挂单必须先取消再重新挂出，因为没有实现原子式的挂单更新。
- `make-offer`、`accept-offer`、`cancel-offer`、`sell`：这个市场界面没有可执行的报价流程。
- `settle`、`reconcile`：这个界面没有结算或对账的权限。

完整表格见[能做什么，不能做什么](/docs-stampdex/zh-cn/capabilities/)。

## 相关内容

- [收藏 Bitcoin Stamps](/docs-stampdex/zh-cn/guides/collect-stamps/)
- [资产身份](/docs-stampdex/zh-cn/concepts/asset-identity/)
- [合集页面](/docs-stampdex/zh-cn/guides/collection-pages/)
