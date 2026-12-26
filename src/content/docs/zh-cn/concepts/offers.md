---
title: 报价
description: 关于 StampDEX 的报价支持，生态系统注册表记录了什么，以及为什么存在报价界面不等于报价已经是正式发布的交易方式。
source:
  repo: bitcoinuniverseio/core registry, with the application surface checked in bitcoinuniverseio/stampdex
  path: MARKETPLACE_PROTOCOL_REGISTRY offer actions, stamp-offers module, release registry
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

之所以有这一页，是因为诚实的答案比“是”或“否”更复杂，而能保护您的正是那个复杂的版本。

## 注册表记录了什么

| 操作 | Bitcoin Stamps | SRC-20 |
| --- | --- | --- |
| `make-offer` | 不支持 | 不支持 |
| `accept-offer` | 不支持 | 不支持 |
| `cancel-offer` | 不支持 | **支持** |
| `sell` | 不支持 | 不支持 |

对于每一个不支持的条目，记录的原因都是：该协议在这个市场界面上没有可执行的报价流程。

SRC-20 支持 `cancel-offer` 却不支持 `make-offer`，看起来很奇怪。这一点值得直说，而不是含糊带过：注册表记录的是撤回的能力，不是提出报价的能力。

## 产品中有什么

StampDEX 确实有一个用于 Stamps 的报价界面，它有自己的状态和两种结算模式：一种是宽泛的需求信号，明确不可结算；另一种是定向交换，由买方预先签名，卖方只签署自己的 Stamp 输入。第二种模式完全不持有托管资金。

这些都不改变上面的答案。代码存在不等于能力已发布。一项操作是不是受支持的交易方式，由平台注册表记录，而它把这些操作记录为不支持。

另外，应用自身的发布证据中，没有 Stamp 报价生命周期的受控主网运行记录。见[发布证据](/docs-stampdex/zh-cn/project/release-evidence/)。

## 这对您意味着什么

- **不要围绕提出或接受报价来计划交易。** 请使用挂单。
- 如果您遇到报价界面，请把它当作仍在开发中的界面，而不是已发布的结算途径。
- 受支持的交易方式是：挂单、下架和购买，两个协议都一样。见[能做什么，不能做什么](/docs-stampdex/zh-cn/capabilities/)。

## 相关内容

- [能做什么，不能做什么](/docs-stampdex/zh-cn/capabilities/)
- [发布证据](/docs-stampdex/zh-cn/project/release-evidence/)
- [收藏 Bitcoin Stamps](/docs-stampdex/zh-cn/guides/collect-stamps/)
