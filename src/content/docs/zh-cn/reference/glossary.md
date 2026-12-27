---
title: 核心术语与双语词汇表
description: "用通俗语言解释 StampDEX 使用的术语，从 CPID 和分发器，到每个挂单专用的托管地址，以及挂单所用的签名类型。"
source:
  path: product vocabulary across the marketplace and stamps modules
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

**锚点 UTXO（Anchor UTXO）。** 卖方挂单时花费并归还的小额标记输出。金额为 548 sat。如果您的钱包里没有，StampDEX 会构建一个。

**比特币 Stamps（Bitcoin Stamps）。** 直接存储在比特币交易中的图像作品。图像字节就在链上，因此只要比特币存在，作品就存在。

**确认（Confirmation）。** 交易被收入一个区块。之后每增加一个区块，就多一次确认。StampDEX 在两次确认时结算 SRC-20 订单。

**CPID。** Stamp 的 Counterparty 资产 id。Stamp 以 Counterparty 资产的形式发行，这个 id 是 Stamp 身份的一部分。

**部署（Deployment）。** 创建 SRC-20 代币的交易，其中包含代币的规则、最大供应量和铸造限额。部署交易的哈希用来识别该代币。

**分发器（Dispenser）。** 即 Counterparty 分发器，一种类似自动售货机的 Counterparty 合约。向它发送要价所需的 BTC，它就会分发资产。关闭分发器后，资产归还之前有一段协议规定的冷却期。

**粉尘输出（Dust output）。** 用来承载结构而不是价值的小额输出。SRC-20 数据块每个为 330 sat；卖方锚点为 548。

**托管地址（Escrow addresses）。** 为单个挂单创建的地址。买方付款后，在 SRC-20 交易期间先存放付款，再存放代币。在该笔交易期间，StampDEX 控制这些地址的密钥；密钥加密存放在服务器端。

**执行模式（Execution mode）。** 交易的执行方式。`external-execution` 表示交易在 StampDEX 执行，而不是在其他 Bitcoin Universe 产品内执行。

**费率（Fee rate）。** 交易为每个虚拟字节向比特币网络支付的费用，单位为 sat/vB。它付给矿工，而不是 StampDEX。

**地板价（Floor）。** 当前有效挂单中的最低价格。没有挂单时就没有地板价，StampDEX 会如实说明，而不是显示 0。

**索引（Index）。** 读取比特币链，并回答“谁持有什么”之类问题的服务。请参阅[数据来源](/docs-stampdex/zh-cn/concepts/data-provenance/)。

**铸造进度（Mint progress）。** 代币的最大供应量中已铸造的百分比。达到 100% 时，铸造即告结束。

**一次性操作挑战（One-time action challenge）。** 执行写操作前由您的钱包签名的一条短消息。它写明操作、您的地址和确切请求的哈希，五分钟后过期，并且只能使用一次。

**PSBT。** 部分签名的比特币交易。StampDEX 负责构建，您的钱包负责检查和签名。没有您的签名，任何资产都不会移动。

**链重组（Reorg）。** 原本属于链的某个区块被替换。StampDEX 会针对链重组，持续重新检查已完成的 SRC-20 交易。

**Sat、sats。** 比特币的最小单位。100,000,000 sat 等于 1 BTC。这里的挂单价格以每个代币多少 sat 报价。

**服务费（Service fee）。** StampDEX 自己的费用：SRC-20 交易每一方收取 1.5%，每一方最低 500 sat；铸造、部署或转账则固定收取 1,500 sat。请参阅[费用](/docs-stampdex/zh-cn/reference/fees/)。

**SIGHASH_ALL | ANYONECANPAY。** 卖方在挂单输入上使用的签名类型。它只对这一个输入和所有输出作出承诺，因此挂单可以留在订单簿上，而不会锁定卖方钱包的其余部分。

**来源映射（Source map）。** 市场每一行旁边的对象，写明每个数字来自哪里：`stampchain`、`stampdex` 或 `none`。

**SRC-20。** 建立在比特币 Stamps 之上的代币标准。部署、铸造和转账都是由索引读取的 Stamp 交易。

**SRC-101。** 同一系列中的名称标准，用于链上域名。

**代码（Ticker）。** SRC-20 代币的简称，例如 KEVIN。代码不等于身份。请参阅[资产身份](/docs-stampdex/zh-cn/concepts/asset-identity/)。

**不可用（Unavailable）。** 我们无法向来源查询。与未知不同。

**未知（Unknown）。** 来源没有给出答案。绝不会显示为 0。

**UTXO。** 未花费的输出，即交易所花费的比特币所有权单位。
