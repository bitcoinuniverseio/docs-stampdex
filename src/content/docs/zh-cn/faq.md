---
title: 常见问题
description: 关于 StampDEX 大家最常问的问题和简短回答，从资金保管、费用到挂单价格为什么不能直接修改，每条都附有完整说明的链接。
source:
  path: across the marketplace, stamps, and market modules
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

## 使用 StampDEX 需要钱包吗？

不需要。市场、Stamps、合集、动态、地址持仓和 API 都对所有人开放。只有在您要买入、卖出，或者想让网站知道哪个地址属于您时，才需要钱包。

## StampDEX 会持有我的资金吗？

购买 Stamp 时不会：这只是您与卖方的 Counterparty 分发器之间的一笔比特币交易。

进行 SRC-20 交易时会，但只是暂时的。在代币到达您手中之前，您的付款会存放在由 StampDEX 控制的托管地址中。StampDEX 会在您签名之前说明这一点。请参阅[您的资金在哪里](/docs-stampdex/zh-cn/concepts/custody/)。

## StampDEX 是非托管的吗？

对 SRC-20 交易来说不是，StampDEX 也不这样宣称。请参阅[安全与信任](/docs-stampdex/zh-cn/safety/)。

## StampDEX 收取哪些费用？

SRC-20、Atomic Stamp、域名、拍卖和物品报价的每一方收取 1.5%，合计为 3%。每笔 SRC-20 铸造、部署或转账交易固定收取 1,500 sat，因此铸造 20 次会收取 20 次。发行铸造无论单次还是批量都只收取一次。通过分发器购买 Stamp 时，除标价外不收取任何费用。网络费归矿工所有。请参阅[费用](/docs-stampdex/zh-cn/reference/fees/)。

## 最低成交额是多少？

整个挂单至少 10,967 sat。低于这个价格时，费用输出太小，比特币网络不会转发。请参阅[费用](/docs-stampdex/zh-cn/reference/fees/)。

## 我可以更改挂单的价格吗？

不能直接修改。注册表将 `update-listing` 记录为两个协议都不支持，因为没有实现原子化的挂单更新：挂单必须先取消，再重新挂出。StampDEX 提供引导式改价，把这两步串在一起，但仍然会产生一个新订单，并需要一次新签名。请参阅[更改挂单价格](/docs-stampdex/zh-cn/guides/change-a-listing-price/)。

## 我可以对某件资产出价吗？

不可以。注册表将 `make-offer` 和 `accept-offer` 记录为两个协议都不支持。请参阅[出价](/docs-stampdex/zh-cn/concepts/offers/)。

## 为什么有的数字显示为未知？

因为数据源没有给出答案。StampDEX 从不用 0 代替缺失的数值。请参阅[未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)。

## 数据来自哪里？

比特币链上数据来自 Universe 运营的基础设施。Stamps 和 SRC-20 索引目前来自第三方 stampchain.io，StampDEX 在页面上和状态端点中都说明了这一点。请参阅[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)。

## 两个代币的代码相同，哪个是真的？

代码不是身份。请把代币页面上的部署交易和区块，与您研究过的那个代币进行核对。请参阅[资产身份](/docs-stampdex/zh-cn/concepts/asset-identity/)。

## 我的交易花了不少时间，需要担心吗？

通常不需要。速度取决于比特币确认，结算默认等待两个区块的深度，订单页面会列出每个状态及其交易 ID。请参阅[订单生命周期](/docs-stampdex/zh-cn/concepts/order-lifecycle/)和[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 我的订单显示 Failed（失败），钱没了吗？

没有。钱在该挂单的托管地址中，您可以在任何区块浏览器中查到。结算在那里停了下来，而没有在余额无法核实的情况下放款。请参阅[恢复](/docs-stampdex/zh-cn/concepts/recovery/)。

## 有 API 吗？

有，就是网站自己使用的那一套，读取数据无需密钥。请从 [API 快速入门](/docs-stampdex/zh-cn/api/quickstart/)开始。

## 我可以从自己网站的前端调用 API 吗？

不能直接调用。浏览器跨源访问采用白名单。请从您的后端调用。媒体路由对任何来源开放。

## 如何报告错误或安全问题？

错误：[GitHub issues](https://github.com/bitcoinuniverseio/stampdex/issues)。安全问题：请发送邮件至 `legal@bitcoinuniverse.io`，不要公开提交 issue。
