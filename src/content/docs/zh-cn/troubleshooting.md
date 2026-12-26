---
title: 故障排查
description: 大家在 StampDEX 上实际遇到的问题、各自的原因和解决办法，从未知数值、频率限制到无法重新挂出的 Stamp。
source:
  path: error strings across orders, stamps, market, and media modules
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

如果涉及资金，请先看[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。本页介绍其他所有问题。

## 某个数字显示为未知

数据源对该字段没有给出答案。这是有意为之：StampDEX 从不用 0 代替缺失的数值。请查看[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)，了解哪项服务提供哪个数字；要了解数据新鲜度，请查看状态端点。

## 网站正常，但数据看起来是旧的

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/status
```

`summary` 字段会用通俗的文字说明索引是否已到达比特币最新区块。索引落后时，StampDEX 会展示它已有的读数及其时间，而不会假装它们是最新的。服务器端缓存也会把响应保留 20 秒到几分钟；请参阅[数据新鲜度](/docs-stampdex/zh-cn/concepts/freshness/)。

## API 返回 HTTP 429

您超出了频率限制。默认为每分钟 300 次请求，有些路由要严格得多。请等待一分钟并放慢速度。媒体路由不计入。请参阅[频率限制](/docs-stampdex/zh-cn/api/rate-limits/)。

## 我的浏览器应用无法调用 API

浏览器跨源访问采用白名单，而不是完全开放，因此任意来源都不会从 JSON API 得到跨源响应。请从您自己的后端调用。媒体路由是例外，对任何来源都提供服务。

## 我的付款已确认，但订单还不是 Filled（已成交）

结算要等待付款确认、代币余额得到核实，然后还要等待结算交易达到两个区块的深度。这通常会在几个区块内自行完成。要查看它实际进行到哪一步，最快的方法是：

```bash frame=none
curl https://stamp.api.bitcoinuniverse.io/api/v1/indexer/orders/ORDER_ID
```

共五个步骤，每一步都有状态。请参阅[结算生命周期](/docs-stampdex/zh-cn/concepts/settlement-lifecycle/)。

## 订单显示 Failed（失败）

付款已确认，但索引没有及时显示预期的代币余额。您的 BTC 仍在该挂单的托管地址中，没有丢失。请参阅[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 我想要的挂单不见了

要么它已售出，要么抵押检查证明它无效并将其移除。"Could not verify the seller collateral right now"（目前无法核实卖方抵押）是第三种情况：索引没有响应，因此系统阻止了成交，而没有靠猜测处理。请过几分钟再试。

## 我的钱包无法挂单、取消或铸造

有些钱包没有提供在这里执行这些操作的功能，StampDEX 会隐藏该操作，而不是显示一个会失败的按钮。OKX Wallet 不能挂单、取消或铸造。任何人都无法通过 Leather、Xverse 或 OKX Wallet 开启或关闭 Counterparty 分发器。请参阅[钱包](/docs-stampdex/zh-cn/reference/wallets/)。

## 我的钱包签了名，但什么都没发生

签署消息和签署交易是两回事。变更类操作会先请求一次简短的消息签名，而该签名本身不会转移任何东西。如果操作随后失败，可能是质询已过期：质询的有效期为五分钟，且只能使用一次。请从头重试该操作。

## Stamp 图片无法加载

有些 Stamps 引用了索引无法提供的媒体，有些则文件很大。StampDEX 会显示带有说明的媒体缺失状态，而不是一张损坏的图片。原始字节仍在比特币链上，Stamp 页面也附有该交易的链接。

## 我下架的 Stamp 还没有回来

关闭分发器后，资产要经过冷却期才会返回。这是 Counterparty 协议的行为，交易市场这一层没有任何办法缩短它。请参阅[上架和下架 Stamp](/docs-stampdex/zh-cn/guides/list-a-stamp/)。

## 分发器购买交易无法构建

如果无法恢复描述交易输入所需的数据，系统就不会提供可签名的交易，而是向您显示警告。这种拒绝是有意为之：您的钱包无法检查的交易，就不是您应该签署的交易。请稍后再试。

## 其他问题

请提交 [GitHub issue](https://github.com/bitcoinuniverseio/stampdex/issues)，说明您做了什么、预期结果是什么、实际发生了什么。如果是疑似安全问题，请改为发送邮件至 `legal@bitcoinuniverse.io`。
