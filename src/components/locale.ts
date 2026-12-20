/** Which language a page is in, read from its path. */
export const isZh = (url: URL): boolean => url.pathname.includes('/zh-cn/');

/** The docs base path for that language. */
export const docsBase = (zh: boolean): string => (zh ? '/docs-stampdex/zh-cn' : '/docs-stampdex');
