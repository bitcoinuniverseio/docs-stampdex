---
title: 媒体资源 API
description: "通过 StampDEX API 获取 Stamp 图像和代币标志，了解其缓存行为，以及对不可信 Stamp 文件采用的内容策略。"
source:
  path: stamp media cache, media controller, logo resolver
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

这些路由返回的是字节，而不是 JSON，并且不计入 API 频率限制。只有这些路由会向任意浏览器来源提供内容。

## 路由

| 方法 | 路径 | 提供的内容 |
| --- | --- | --- |
| GET | `/api/v1/stamps/assets/:file` | Stamp 原始字节，地址格式为 `<txhash>.<ext>` |
| GET | `/api/v1/stamps/:id/preview` | 渲染后的预览图。`?w=160`、`?w=320` 或 `?w=640` 返回限定尺寸的 WebP 缩略图；不带 `w` 则返回原始字节 |
| GET | `/api/v1/src20/logo/:tick` | 代币标志，在服务器上解析一次。没有任何来源提供时返回 404 |

## 示例

```bash frame=none
curl -o kevin-thumb.webp \
  "https://stamp.api.bitcoinuniverse.io/api/v1/stamps/1472320/preview?w=320"
```

## 缓存

| 路由 | 响应头 |
| --- | --- |
| 原始资源 | `Cache-Control: public, max-age=31536000, immutable` |
| 预览图 | `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` |

原始资源按内容寻址，因此同一路径下的字节永远不会改变。您可以永久缓存它们。

预览图支持 `If-None-Match`，并会返回 304。每个媒体响应都带有 `Server-Timing: media-cache;desc=hit|miss`，您可以据此判断是否由服务器缓存响应。

没有任何来源提供的代币标志会返回 404，而这个 404 本身也可以缓存一小时，因此缺失的标志不会让每次页面浏览都多查询一次。

## 为什么缩略图很重要

索引提供的原始 Stamp 预览图大小为 60 KB 到 900 KB。`?w=` WebP 缩略图为 3 KB 到 40 KB。请在网格和列表中使用缩略图，只在单独查看时使用原图。

## 以防御方式提供不可信文件

Stamp 是某个人写入比特币的任意字节。其中有些是 HTML 或 SVG。

- 只有常见图像类型会以其自身的内容类型提供。其他内容一律作为通用二进制流提供，因此浏览器不会执行它。
- HTML 和 SVG 预览带有严格的内容安全策略：将其放入沙盒，并阻止所有对外请求、脚本、表单以及其他网站的嵌入。

如果您要在自己的产品中嵌入 Stamp 媒体，请同样谨慎。这些字节不是您的，也没有任何人审核过。

## 相关内容

- [Stamps 接口](/docs-stampdex/zh-cn/api/stamps/)
- [频率限制](/docs-stampdex/zh-cn/api/rate-limits/)
