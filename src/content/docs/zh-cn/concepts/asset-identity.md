---
title: 资产身份
description: 在 StampDEX 上，哪些事实能确定一个 SRC-20 代币和一枚 Bitcoin Stamp 的身份，让仿冒品无法借用真资产的声誉。
source:
  path: market aggregation identity fields, stamp detail fields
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

两种不同的资产可以同名。本页说明这里用哪些事实来识别一项资产，让您始终清楚自己买的是什么。

## SRC-20 代币

只凭代码无法确定是哪个代币，部署才可以。每个代币都带有：

- 代码
- 部署交易哈希
- 部署所在的区块和时间
- 创建者地址
- 最大供应量和已铸造供应量
- 持有者数量

部署交易会显示在三个地方，您不必只凭代码就相信一个代币：

- 市场列表，在代码旁边单独的一列
- 每一条搜索结果
- 代币页面，在价格上方

购买前，请核对部署交易与您研究过的代币是否一致。仿冒的部署无论代码写成什么，交易哈希和区块都不同。

搜索从不合并代码相同的两个部署。如果存在两个，您会看到两行，各自带有自己的交易，由您来选择。代币列表以代码加部署交易作为键，从不只用代码，因为只用代码会把两个部署中的第二个当作重复项丢掉。

如果没有任何数据源报告某一行的部署，这一行会直接说明，不会退回到只用代码。该行来源映射中的身份字段为 `none`，部署交易为 null。

URL 的形式和各种解析状态见[部署身份](/docs-stampdex/zh-cn/concepts/deployment-identity/)。

## Bitcoin Stamps

一枚 Stamp 的身份是一组链上事实：

| 事实 | 字段 |
| --- | --- |
| Stamp 编号 | `stamp` |
| Counterparty 资产 ID | `cpid` |
| 创建它的交易 | 交易哈希 |
| 创建者地址 | 创建者 |
| 确切的字节内容 | 文件哈希和文件大小 |
| 存在多少份 | 供应量，以及发行是否已锁定 |
| 文件类型 | MIME 类型 |

图像的字节存放在比特币链上。Stamp 页面上的文件哈希就是这些字节的哈希，所以没有人能在事后替换图像。

## 查询交易

把 64 个字符的交易 ID 粘贴到搜索框，StampDEX 会同时给出两种可能：该交易对应的 Stamp，以及该交易对应的 SRC-20 部署。它不会替您选择其中任何一个。

## 合集是元数据

合集是把多枚 Stamp 归为一组的人工整理元数据。成员关系来自合集索引，而不是来自链上，因此 StampDEX 会在页面上注明合集数据的来源。见[合集页面](/docs-stampdex/zh-cn/guides/collection-pages/)。

## 这一切背后的规则

身份事实与价格事实并排显示，仿冒品就无法借用真资产的声誉。某项事实无法获得时，页面会显示未知，从不猜测。

## 相关内容

- [部署身份](/docs-stampdex/zh-cn/concepts/deployment-identity/)
- [未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)
- [代币页面](/docs-stampdex/zh-cn/guides/token-pages/)
