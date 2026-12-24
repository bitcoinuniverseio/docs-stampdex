---
title: 市场数据
description: StampDEX 上每个数字的含义，由哪个数据源给出，如何推算得出，以及防止荒谬数字被照搬的保护措施。
source:
  path: market aggregation util, stamps market service, src20 hub map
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

## 核心数字

| 数字 | 含义 |
| --- | --- |
| 地板价 | 当前有效挂单中的最低价，单位是每个代币多少 sat。没有挂单就没有地板价 |
| 挂单 | StampDEX 订单簿上真实的已签名挂单 |
| 成交量 | 所示时间段内的成交金额，来自该行注明的数据源 |
| 持有者 | 持有该代币的地址数，来自索引 |
| 铸造进度 | 已铸造供应量与最大供应量之比 |
| 市值 | 价格乘以供应量，来自注明的数据源，并设有合理性检查 |
| 价格变化 | 该时间段内的百分比，来自数据源，或由已记录的成交推算 |

## 数字如何选取

每个数字都有一个优先顺序，遇到第一个给出答案的数据源就停止。对于 SRC-20 代币：

| 数字 | 优先顺序 |
| --- | --- |
| 地板价 | 市场数据源的地板价，然后是市场数据源的价格，然后是索引价格，最后是 StampDEX 订单簿自身的最低单价 |
| 成交量 | 市场数据源，然后是索引，最后是 StampDEX 自己记录的成交 |
| 持有者 | 市场数据源，然后是索引，最后是 StampDEX 自己的统计 |
| 市值 | 市场数据源，然后是索引，最后是价格乘以已铸造供应量 |
| 价格变化 | 市场数据源，然后是索引，最后由 StampDEX 记录的价格历史推算 |

为零或为负的地板价视为没有答案，而不是价格为零。供应量以字符串形式传递，因此很大的数字在传到您屏幕的途中不会丢失精度。

## 市值保护

如果计算出的市值超过比特币的总供应量 21,000,000 BTC，就会报告为未知，而不是照搬。这项保护源于一次真实的读数：一个声明最大供应量为二的六十四次方的代币，得出了超过两亿 BTC 的市值。那不是市值，而是损坏的输入。

## 总数会注明覆盖范围

汇总数字只对给出答案的行求和，旁边会注明覆盖范围。`0.037 BTC (3/106)` 表示一百零六个代币中有三个有成交量读数。它不是整个市场列表的成交量。

对于 Stamps，汇总地板价是报告了正数地板价的各合集中的最低值，绝不会用零来代替没有回答的情况。响应中还带有覆盖计数，说明有多少个合集给出了报告。

## 价格历史

图表只绘制已完成的成交：每笔成交一个点，下方是成交量。要价绝不会当作成交画出来，各点之间也不连线，因为两笔成交之间并没有价格。冷清的市场画出来就是稀疏的图表，而这正是冷清市场的真实样子。

## 新鲜度

市场内容在服务器端缓存。最短约 20 秒，最长几分钟，因此数字可能比实时成交落后这么久。见[数据新鲜度](/docs-stampdex/zh-cn/concepts/freshness/)。

## 相关内容

- [未知不等于零](/docs-stampdex/zh-cn/concepts/unknown-is-not-zero/)
- [数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)
- [市场列表](/docs-stampdex/zh-cn/guides/browse-the-market/)
