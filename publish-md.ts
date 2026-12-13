import { initRenderer } from "./src/doocs-md/core/src/index";
import { marked } from "marked";
import * as fs from "fs";
import * as path from "path";
import * as yaml from "js-yaml";

// ============ 读取配置文件 ============
interface Config {
  wechat: {
    appId: string;
    appSecret: string;
  };
  author?: string;
}

function loadConfig(): Config {
  const configPath = path.join(process.cwd(), "config.yaml");
  if (!fs.existsSync(configPath)) {
    throw new Error(
      "配置文件 config.yaml 不存在，请复制 config.example.yaml 并填写配置",
    );
  }
  const configContent = fs.readFileSync(configPath, "utf-8");
  return yaml.load(configContent) as Config;
}

const CONFIG = loadConfig();
const WECHAT_APPID = CONFIG.wechat?.appId || process.env.WECHAT_APPID;
const WECHAT_APPSECRET =
  CONFIG.wechat?.appSecret || process.env.WECHAT_APPSECRET;
const DEFAULT_AUTHOR = CONFIG.author || "Anonymous";

// ============ 内联样式映射（深绿 + 金灰编辑主题） ============
const PRIMARY_COLOR = "#315B4D";
const HEADING_COLOR = "#193F33";
const SUBHEADING_COLOR = "#1F342D";
const EMPHASIS_COLOR = "#204E40";
const GOLD_ACCENT = "#C3AC7F";
const TEXT_COLOR = "#323634";
const FONT_FAMILY =
  "-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',Arial,sans-serif";
const CODE_FONT = "Consolas,Monaco,Menlo,monospace";

const STYLES: Record<string, string> = {
  // ---- 标题：依靠字重、留白和结构线建立层级 ----
  h1: `margin:40px 0 24px;font-size:23px;font-weight:700;color:${HEADING_COLOR};line-height:1.5em;letter-spacing:1px;text-align:left;`,
  h2: `margin:0 0 24px;display:block;line-height:1.5em;text-align:left;position:relative;padding:0;border:none;`,
  h2_rule: `display:block;width:40px;height:0;margin:40px 0 26px;padding:0;border:none;border-top:1px solid ${GOLD_ACCENT};`,
  h2_content: `display:block;font-size:22px;color:${HEADING_COLOR};line-height:1.5em;letter-spacing:1px;font-weight:700;padding:0;border:none;`,
  h3: `margin:28px 0 17px;padding:0;display:block;border:none;`,
  h3_content: `display:block;font-size:19px;color:${SUBHEADING_COLOR};line-height:1.55em;letter-spacing:0.5px;font-weight:700;`,
  h4: `margin:24px 0 12px;font-size:16.5px;font-weight:700;color:${TEXT_COLOR};line-height:1.6em;`,

  // ---- 正文 ----
  p: `color:${TEXT_COLOR};font-size:16px;line-height:1.95em;letter-spacing:0.55px;text-align:left;text-indent:0em;margin:0 0 18px;padding:0;`,
  blockquote: `margin:22px 0;padding:2px 0 2px 14px;border:none;border-left:2px solid ${GOLD_ACCENT};border-radius:0;background:transparent;display:block;overflow:visible;`,
  blockquote_p: `text-indent:0em;padding:0;color:#4a4a4a;font-size:15.5px;line-height:1.9em;letter-spacing:0.4px;text-align:left;font-weight:normal;margin:0;`,

  // ---- 列表 ----
  ul: `list-style-type:disc;list-style-position:inside;margin:0 0 18px;padding:0!important;color:${TEXT_COLOR};`,
  ol: `list-style-type:decimal;list-style-position:inside;margin:0 0 18px;padding:0!important;color:${TEXT_COLOR};`,
  li: `margin:5px 0;padding:0;`,
  li_section: `display:inline;margin:0;color:${TEXT_COLOR};font-size:16px;line-height:1.9em;letter-spacing:0.55px;text-align:left;font-weight:normal;`,

  // ---- 行内元素 ----
  code: `color:${PRIMARY_COLOR};font-size:14px;line-height:1.7em;letter-spacing:0em;background:transparent;border:none;margin:0;padding:0 1px;border-radius:0;overflow-wrap:anywhere;font-family:${CODE_FONT};word-break:break-word;`,
  table_code: `color:${TEXT_COLOR};font-size:inherit;line-height:inherit;letter-spacing:inherit;background:transparent;border:none;margin:0;padding:0;border-radius:0;overflow-wrap:anywhere;font-family:inherit;word-break:break-all;`,
  strong: `color:inherit;font-weight:700;`,
  standalone_strong: `color:${EMPHASIS_COLOR};font-weight:700;`,
  a: `color:inherit;font-weight:600;border-bottom:1px solid rgba(32,78,64,0.45);text-decoration:none;overflow-wrap:break-word;`,
  em: `font-style:italic;color:inherit;`,

  // ---- 代码块：稳定的深色容器，不使用阴影和装饰性窗口栏 ----
  pre: `margin:22px 0;padding:0;border:1px solid rgba(49,91,77,0.26);border-radius:4px;box-shadow:none;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;background:#20252b;text-align:left;`,
  "code.hljs": `display:block;width:max-content;min-width:100%;box-sizing:border-box;overflow:visible;padding:15px 16px;color:#c9d1d9;background:#20252b;border-radius:4px;font-family:${CODE_FONT};font-size:13px;line-height:1.72em;white-space:pre;overflow-wrap:normal;word-break:normal;text-align:left;`,
  "hljs-attr": `color:#f0b47a;line-height:1.72em;`,
  "hljs-string": `color:#a5d6a7;line-height:1.72em;`,
  "hljs-literal": `color:#79c0ff;line-height:1.72em;`,
  "hljs-comment": `color:#8b949e;font-style:italic;line-height:1.72em;`,
  "hljs-keyword": `color:#d2a8ff;line-height:1.72em;`,
  "hljs-number": `color:#f0b47a;line-height:1.72em;`,
  "hljs-built_in": `color:#e6c07b;line-height:1.72em;`,

  // ---- 图片 ----
  img: `display:block;margin:0 auto;width:100%;max-width:100%;height:auto;border-radius:0;object-fit:contain;box-sizing:border-box;`,
  figure: `margin:0 0 18px;padding:0;display:flex;flex-direction:column;justify-content:center;align-items:center;`,
  figcaption: `color:#777a78;font-size:12.5px;line-height:1.6em;letter-spacing:0em;text-align:center;font-weight:normal;margin:7px 0 0;padding:0;`,

  // ---- 表格：保留原始表格结构，不自动转卡片或列表 ----
  table: `color:${TEXT_COLOR};width:100%;table-layout:auto;border-collapse:separate;border-spacing:0;margin:0;border:1px solid rgba(49,91,77,0.20);border-radius:4px;font-size:13px;line-height:1.55em;`,
  th: `border:none;padding:9px 8px;background:${PRIMARY_COLOR};color:#fff;-webkit-text-fill-color:#fff;opacity:1;text-shadow:none;font-weight:700;text-align:left;vertical-align:top;word-break:normal;white-space:normal;`,
  td: `border:none;border-bottom:1px solid rgba(49,91,77,0.10);padding:9px 8px;color:${TEXT_COLOR};text-align:left;vertical-align:top;word-break:break-word;overflow-wrap:anywhere;`,

  // ---- 分隔 / 脚注 ----
  hr: `border:none;border-top:1px solid rgba(195,172,127,0.55);margin:30px 0;`,
  footnotes_sep: `margin:30px 0 15px;padding:0;border:none;border-bottom:1px solid rgba(195,172,127,0.55);`,
  footnotes_title: `display:block;color:${SUBHEADING_COLOR};font-size:18px;line-height:1.55em;text-align:left;font-weight:700;`,
  footnotes: `margin:0.5em 0;font-size:13px;line-height:1.7em;color:${TEXT_COLOR};`,
  footnote_word: `color:inherit;font-weight:700;`,
  footnote_ref: `line-height:0;color:inherit;font-weight:700;`,

  // ---- 容器 ----
  section: `font-family:${FONT_FAMILY};font-size:16px;line-height:1.95em;text-align:left;color:${TEXT_COLOR};`,
};

// ============ 微信 API 工具 ============

async function getAccessToken(): Promise<string> {
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}`;
  const response = await fetch(url);
  const data: any = await response.json();
  if (data.access_token) return data.access_token;
  throw new Error(`获取 access_token 失败: ${JSON.stringify(data)}`);
}

async function uploadImage(
  accessToken: string,
  imagePath: string,
): Promise<{ url: string; mediaId: string }> {
  const url = `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${accessToken}&type=image`;
  const imageBuffer = fs.readFileSync(imagePath);
  const boundary = `----WebKitFormBoundary${Date.now()}`;
  const formData = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="media"; filename="${path.basename(imagePath)}"\r\nContent-Type: image/jpeg\r\n\r\n`,
    ),
    imageBuffer,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` },
    body: formData,
  });
  const data: any = await response.json();
  if (data.url && data.media_id) {
    return { url: data.url, mediaId: data.media_id };
  }
  throw new Error(`上传图片失败: ${JSON.stringify(data)}`);
}

async function getCoverImage(accessToken: string): Promise<string | null> {
  const url = `https://api.weixin.qq.com/cgi-bin/material/batchget_material?access_token=${accessToken}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ type: "image", offset: 0, count: 1 }),
  });
  const data: any = await response.json();
  return data.item?.[0]?.media_id || null;
}

async function publishDraft(
  accessToken: string,
  title: string,
  content: string,
  thumbMediaId: string,
  options: { author?: string; digest?: string } = {},
): Promise<string> {
  const url = `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${accessToken}`;
  const article: any = { title, content, thumb_media_id: thumbMediaId };
  if (options.author) article.author = options.author;
  if (options.digest) article.digest = options.digest;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ articles: [article] }),
  });
  const data: any = await response.json();
  if (data.media_id) return data.media_id;
  throw new Error(`发布草稿失败: ${JSON.stringify(data)}`);
}

// 顺序处理图片（保证第一张作为封面）
async function processImages(
  markdown: string,
  mdDir: string,
  accessToken: string,
): Promise<{ content: string; images: string[]; firstMediaId?: string }> {
  const images: string[] = [];
  let firstMediaId: string | undefined;
  let content = markdown;

  // 找出所有本地图片
  const matches: Array<{
    full: string;
    alt: string;
    path: string;
    index: number;
  }> = [];
  const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    const imgPath = match[2];
    if (!imgPath.startsWith("http://") && !imgPath.startsWith("https://")) {
      matches.push({
        full: match[0],
        alt: match[1],
        path: imgPath,
        index: match.index,
      });
    }
  }

  console.log(`   发现 ${matches.length} 张本地图片`);

  // 按顺序处理（先上传第一张作为封面）
  for (let i = 0; i < matches.length; i++) {
    const { full, alt, path: imgPath } = matches[i];
    const fullPath = path.resolve(mdDir, imgPath);

    if (!fs.existsSync(fullPath)) {
      console.log(`   ⚠️  图片不存在: ${imgPath}`);
      continue;
    }

    try {
      console.log(
        `   📤 上传图片 ${i + 1}/${matches.length}: ${path.basename(imgPath)}...`,
      );
      const { url, mediaId } = await uploadImage(accessToken, fullPath);
      images.push(url);

      // 第一张作为封面
      if (i === 0) {
        firstMediaId = mediaId;
        console.log(`   ✅ 上传成功 (将作为封面)`);
      } else {
        console.log(`   ✅ 上传成功`);
      }

      // 替换内容
      content = content.replace(full, `![${alt}](${url})`);
    } catch (error: any) {
      console.log(`   ❌ 上传失败: ${error.message}`);
    }
  }

  return { content, images, firstMediaId };
}

// 更健壮的内联样式添加函数 (mdnice 风格)
function addInlineStyles(html: string): string {
  let s = html;

  // ---- 0. 修复渲染器生成的列表项文本前缀 ----
  // renderer-impl listitem() 会在内容前加 "• " 或 "N. "，
  // 但 mdnice 实际由 CSS list-style-type 显示 bullet/数字，文本不含前缀。
  // 必须在包 section 之前把前缀去掉。
  s = s.replace(/<li([^>]*)>(\s*)•\s/g, "<li$1>$2");
  s = s.replace(/<li([^>]*)>(\s*)\d+\.\s/g, "<li$1>$2");

  // ---- 1. 结构性变换（在添加内联样式之前完成） ----

  // h2: 用独立金灰短线和 span.content 建立编辑式章节层级。
  s = s.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/g,
    (_m, attrs: string, inner: string) => {
      const rule = `<span class="section-rule" style="${STYLES.h2_rule}"></span>`;
      if (inner.includes('class="content"')) {
        const styledInner = inner.replace(
          /<span([^>]*class="content"[^>]*)>/,
          (open) => open.includes('style="')
            ? open.replace(/style="[^"]*"/, `style="${STYLES.h2_content}"`)
            : open.replace(/>$/, ` style="${STYLES.h2_content}">`),
        );
        return `<h2${attrs}>${rule}${styledInner}</h2>`;
      }
      return `<h2${attrs}>${rule}<span class="prefix" style="display:none;"></span><span class="content" style="${STYLES.h2_content}">${inner.trim()}</span><span class="suffix" style="display:none;"></span></h2>`;
    },
  );

  // h3: 用 span.content 包裹
  s = s.replace(
    /<h3([^>]*)>([\s\S]*?)<\/h3>/g,
    (_m, attrs: string, inner: string) => {
      if (inner.includes('class="content"')) {
        const styledInner = inner.replace(
          /<span([^>]*class="content"[^>]*)>/,
          (open) => open.includes('style="')
            ? open.replace(/style="[^"]*"/, `style="${STYLES.h3_content}"`)
            : open.replace(/>$/, ` style="${STYLES.h3_content}">`),
        );
        return `<h3${attrs}>${styledInner}</h3>`;
      }
      return `<h3${attrs}><span class="prefix" style="display:none;"></span><span class="content" style="${STYLES.h3_content}">${inner.trim()}</span><span class="suffix" style="display:none;"></span></h3>`;
    },
  );

  // li: 在内容外包一层 section（mdnice 的列表结构）
  s = s.replace(
    /<li([^>]*)>([\s\S]*?)<\/li>/g,
    (_m, attrs: string, inner: string) => {
      // 跳过已经包含 section 的（doocs 渲染器可能已生成）
      if (inner.includes("<section")) return `<li${attrs}>${inner}</li>`;
      return `<li${attrs}><section style="${STYLES.li_section}">${inner.trim()}</section></li>`;
    },
  );

  // ---- 2. 基础标签内联样式（先处理带 class 的，再处理裸标签）----

  const styleReplacements = [
    // 带 class 的特殊处理（doocs/md 生成的结构）
    { pattern: /<h1[^>]*class="h1"[^>]*>/g, style: STYLES.h1 },
    { pattern: /<h2[^>]*class="h2"[^>]*>/g, style: STYLES.h2 },
    { pattern: /<h3[^>]*class="h3"[^>]*>/g, style: STYLES.h3 },
    { pattern: /<h4[^>]*class="h4"[^>]*>/g, style: STYLES.h4 },
    { pattern: /<p[^>]*class="p"[^>]*>/g, style: STYLES.p },
    { pattern: /<p[^>]*class="footnotes"[^>]*>/g, style: STYLES.footnotes },
    {
      pattern: /<blockquote[^>]*class="blockquote"[^>]*>/g,
      style: STYLES.blockquote,
    },
    { pattern: /<ul[^>]*class="ul"[^>]*>/g, style: STYLES.ul },
    { pattern: /<ol[^>]*class="ol"[^>]*>/g, style: STYLES.ol },
    { pattern: /<li[^>]*class="listitem"[^>]*>/g, style: STYLES.li },
    { pattern: /<code[^>]*class="codespan"[^>]*>/g, style: STYLES.code },
    {
      pattern: /<code[^>]*class="language-[^"]*"[^>]*>/g,
      style: STYLES["code.hljs"],
    },
    {
      pattern: /<code[^>]*class="hljs"[^>]*>/g,
      style: STYLES["code.hljs"],
    },
    { pattern: /<strong[^>]*class="strong"[^>]*>/g, style: STYLES.strong },
    { pattern: /<pre[^>]*class="hljs code__pre"[^>]*>/g, style: STYLES.pre },
    // 不要给 mac-sign SVG span 覆盖成 URL 背景样式（渲染器已内联 SVG）
    { pattern: /<figure[^>]*>/g, style: STYLES.figure },
    { pattern: /<img[^>]*src="[^"]*"[^>]*>/g, style: STYLES.img },
    {
      pattern: /<figcaption[^>]*class="figcaption"[^>]*>/g,
      style: STYLES.figcaption,
    },
    { pattern: /<table[^>]*class="preview-table"[^>]*>/g, style: STYLES.table },
    { pattern: /<th[^>]*class="th"[^>]*>/g, style: STYLES.th },
    { pattern: /<td[^>]*class="td"[^>]*>/g, style: STYLES.td },
    // span.content 内的 h2/h3 子元素（由上面步骤 1 注入，带 class="content"）
    {
      pattern: /<span[^>]*class="content"[^>]*>/g,
      style: ``, // 样式已在步骤 1 内联到 style 属性上，这里不再追加
    },
    // 脚注
    {
      pattern: /<span[^>]*class="footnote-word"[^>]*>/g,
      style: STYLES.footnote_word,
    },
    {
      pattern: /<sup[^>]*class="footnote-ref"[^>]*>/g,
      style: STYLES.footnote_ref,
    },
    // 无 class 的基础标签
    { pattern: /<p(?![^>]*style)[^>]*>/g, style: STYLES.p },
    { pattern: /<h1(?![^>]*style)[^>]*>/g, style: STYLES.h1 },
    { pattern: /<h2(?![^>]*style)[^>]*>/g, style: STYLES.h2 },
    { pattern: /<h3(?![^>]*style)[^>]*>/g, style: STYLES.h3 },
    { pattern: /<h4(?![^>]*style)[^>]*>/g, style: STYLES.h4 },
    { pattern: /<blockquote(?![^>]*style)[^>]*>/g, style: STYLES.blockquote },
    { pattern: /<ul(?![^>]*style)[^>]*>/g, style: STYLES.ul },
    { pattern: /<ol(?![^>]*style)[^>]*>/g, style: STYLES.ol },
    { pattern: /<li(?![^>]*style)[^>]*>/g, style: STYLES.li },
    {
      pattern: /<code(?![^>]*style)(?![^>]*class="language-")[^>]*>/g,
      style: STYLES.code,
    },
    { pattern: /<strong(?![^>]*style)[^>]*>/g, style: STYLES.strong },
    { pattern: /<em(?![^>]*style)[^>]*>/g, style: STYLES.em },
    { pattern: /<a(?![^>]*style)[^>]*>/g, style: STYLES.a },
    { pattern: /<img(?![^>]*style)[^>]*>/g, style: STYLES.img },
    { pattern: /<figcaption(?![^>]*style)[^>]*>/g, style: STYLES.figcaption },
    { pattern: /<hr(?![^>]*style)[^>]*>/g, style: STYLES.hr },
    { pattern: /<table(?![^>]*style)[^>]*>/g, style: STYLES.table },
    { pattern: /<th(?![^>]*style)[^>]*>/g, style: STYLES.th },
    { pattern: /<td(?![^>]*style)[^>]*>/g, style: STYLES.td },
    {
      pattern: /<section(?![^>]*style)(?![^>]*class="footnotes")[^>]*>/g,
      style: STYLES.section,
    },
  ];

  for (const { pattern, style } of styleReplacements) {
    if (!style) continue; // skip empty style entries
    s = s.replace(pattern, (match) => {
      if (match.includes('style="')) {
        return match.replace(/style="([^"]*)"/, `style="$1${style}"`);
      }
      return match.replace(/>$/, ` style="${style}">`);
    });
  }

  // 只给“整段都是粗体”的结论句使用主题深绿；行内术语继续保持中性。
  s = s.replace(
    /(<p\b[^>]*>\s*)<strong([^>]*)style="[^"]*"([^>]*)>([\s\S]*?)<\/strong>(\s*<\/p>)/g,
    `$1<strong$2style="${STYLES.standalone_strong}"$3>$4</strong>$5`,
  );

  // 表格中的行内 code 只保留语义，不使用正文代码标签的红字、底色和圆角。
  s = s.replace(/<table\b[\s\S]*?<\/table>/g, (table) =>
    table.replace(
      /<code([^>]*)style="[^"]*"([^>]*)>/g,
      `<code$1style="${STYLES.table_code}"$2>`,
    ),
  );

  // 四列及以上的宽表保留原生 table，并添加可横向滑动的容器。
  s = s.replace(/<table\b[\s\S]*?<\/table>/g, (table) => {
    const columnCount = (table.match(/<th\b/g) || []).length;
    if (columnCount < 4) return table;
    const minWidth = Math.max(560, columnCount * 120);
    const wideTable = table.replace(
      /<table([^>]*)style="([^"]*)"([^>]*)>/,
      `<table$1style="$2width:${minWidth}px;min-width:${minWidth}px;max-width:none;table-layout:auto;"$3>`,
    );
    return `<section class="table-scroll" style="display:block;width:100%;max-width:100%;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;margin:0;padding:0;">${wideTable}</section>`;
  });

  // 去除 Markdown 渲染器在表格单元格中生成的编辑辅助包装。
  // 单元格直接保留文本与语义标签，避免微信编辑态给 leaf/span 显示逐段边框。
  s = s.replace(/<table\b[\s\S]*?<\/table>/g, (table) => {
    let cleaned = table.replace(/<section\b[^>]*>([\s\S]*?)<\/section>/g, "$1");
    let previous = "";
    while (cleaned !== previous) {
      previous = cleaned;
      cleaned = cleaned.replace(
        /<span\b[^>]*\bleaf=(?:""|'')[^>]*>([\s\S]*?)<\/span>/g,
        "$1",
      );
    }
    return cleaned;
  });

  // ---- 3. blockquote 内的 p 使用 blockquote_p 样式 ----
  s = s.replace(
    /(<blockquote[^>]*>)([\s\S]*?)(<\/blockquote>)/g,
    (_m, open: string, inner: string, close: string) => {
      const fixedInner = inner.replace(
        /<p[^>]*style="[^"]*"[^>]*>/g,
        `<p style="${STYLES.blockquote_p}">`,
      );
      return `${open}${fixedInner}${close}`;
    },
  );

  // ---- 4. 移除装饰性 Mac 三色圆点，代码块只保留统一的深色容器 ----
  s = s.replace(
    /<span[^>]*class="mac-sign"[^>]*>[\s\S]*?<\/span>/g,
    "",
  );

  // ---- 5. 代码块 hljs token 着色（One Dark 主题） ----
  const hljsTokenMap: Record<string, string> = {
    "hljs-attr": STYLES["hljs-attr"],
    "hljs-string": STYLES["hljs-string"],
    "hljs-literal": STYLES["hljs-literal"],
    "hljs-comment": STYLES["hljs-comment"],
    "hljs-keyword": STYLES["hljs-keyword"],
    "hljs-number": STYLES["hljs-number"],
    "hljs-built_in": STYLES["hljs-built_in"],
    "hljs-punctuation": `color:#abb2bf;line-height:26px;`,
  };
  for (const [cls, style] of Object.entries(hljsTokenMap)) {
    const re = new RegExp(`<span[^>]*class="${cls}"[^>]*>`, "g");
    s = s.replace(re, (match) => {
      if (match.includes('style="')) {
        return match.replace(/style="([^"]*)"/, `style="$1${style}"`);
      }
      return match.replace(/>$/, ` style="${style}">`);
    });
  }

  // ---- 6. 修复脚注引用中的 CSS 变量为内联色值 ----
  s = s.replace(
    /color:\s*var\(--md-primary-color\)/g,
    `color:${PRIMARY_COLOR}`,
  );

  // ---- 7. 给裸 <sup> 标签（link 内的脚注上标）加内联样式 ----
  s = s.replace(
    /<sup(?![^>]*style)[^>]*>/g,
    `<sup style="${STYLES.footnote_ref}">`,
  );

  return s;
}

function extractTitle(markdown: string): string {
  const fmMatch = markdown.match(
    /^---\s*\n[\s\S]*?title:\s*(.+?)\n[\s\S]*?---/,
  );
  if (fmMatch) return fmMatch[1].trim();
  const h1Match = markdown.match(/^#\s+(.+)$/m);
  if (h1Match) return h1Match[1].trim();
  return "未命名文章";
}

function normalizeLeadingCover(html: string): string {
  let normalized = html;

  // 首图如果已经被渲染为图片段落，只压缩它自己的上下间距；不要再改后续正文段落的横向/纵向逻辑
  normalized = normalized.replace(
    /^<p([^>]*)class="p image-block"([^>]*)style="([^"]*)"([^>]*)>(\s*<img[^>]*style="([^"]*)"[^>]*>\s*)<\/p>/,
    (
      _match,
      beforeClass,
      afterClass,
      pStyle,
      afterStyle,
      imgHtml,
      imgStyle,
    ) => {
      const nextImgHtml = imgHtml.replace(
        /style="([^"]*)"/,
        `style="${imgStyle};margin:0;width:100%;max-width:100%;box-sizing:border-box;"`,
      );
      return `<p${beforeClass}class="p image-block"${afterClass}style="${pStyle};margin-top:0;margin-bottom:0.35em;"${afterStyle}>${nextImgHtml}</p>`;
    },
  );

  // 兼容旧的 figure 输出：转成纯 img
  normalized = normalized.replace(
    /^<figure[^>]*>\s*(<img[^>]*>)\s*<figcaption[^>]*><\/figcaption>\s*<\/figure>/,
    "$1",
  );

  // 如果还是旧结构里的纯 img，继续只做首图自身的间距压缩
  normalized = normalized.replace(
    /^<img([^>]*)style="([^"]*)"([^>]*)>/,
    (_match, before, style, after) =>
      `<img${before}style="${style};margin:0 0 0.35em;width:100%;max-width:100%;box-sizing:border-box;"${after}>`,
  );

  return normalized;
}

function convertToHTML(markdown: string): string {
  const renderer = initRenderer({
    legend: "alt",
    citeStatus: true,
    countStatus: false,
    isMacCodeBlock: true,
    isShowLineNumber: false,
    themeMode: "light",
  });

  const { markdownContent, readingTime } =
    renderer.parseFrontMatterAndContent(markdown);
  const rawHtml = marked.parse(markdownContent) as string;

  // 表格处理
  let htmlContent = rawHtml.replace(
    /<table>([\s\S]*?)<\/table>/g,
    (match, content) => {
      const processed = content
        .replace(/<th>/g, `<th style="${STYLES.th}">`)
        .replace(/<td>/g, `<td style="${STYLES.td}">`);
      return `<section style="display:block;width:100%;max-width:100%;box-sizing:border-box;overflow:visible;margin:22px 0;"><table style="${STYLES.table}">${processed}</table></section>`;
    },
  );

  // 根据截图特判正文首图：作为封面块处理，压掉上下空白并对齐后续正文
  htmlContent = normalizeLeadingCover(htmlContent);

  // 渲染器的 buildFootnotes() 生成 <h4>引用链接</h4><p class="footnotes">...
  // 但 mdnice 使用 <section class="footnotes-sep"> + <section class="footnotes"> 结构。
  // 我们先拿到原始脚注 HTML，再改造成 mdnice 格式。
  const rawFootnotes = renderer.buildFootnotes();
  let mdniceFootnotes = "";
  if (rawFootnotes) {
    // 解析出每条脚注：<code style="...">[N]</code>...<br/>
    const fnItems: Array<{ index: string; text: string }> = [];
    const fnRegex =
      /<code[^>]*>\[?(\d+)\.?\]?<\/code>\s*([\s\S]*?)(?:<br\s*\/?>|$)/g;
    let fnMatch;
    while ((fnMatch = fnRegex.exec(rawFootnotes)) !== null) {
      // 提取纯文本，去掉内层 HTML 标签但保留链接文字
      let text = fnMatch[2]
        .replace(/<a[^>]*>.*?<\/a>/g, "") // 去掉 ↩ 链接
        .replace(/<\/?span>/g, "")
        .replace(/<\/?i>/g, "")
        .trim();
      // 去掉开头冒号和空格
      text = text.replace(/^:\s*/, "").replace(/^\s+/, "");
      fnItems.push({ index: fnMatch[1], text });
    }
    if (fnItems.length > 0) {
      const sepStyle = STYLES.footnotes_sep;
      const titleStyle = STYLES.footnotes_title;
      const sectionStyle = `margin:0;padding:0;`;
      const itemStyle = `display:flex;font-size:14px;line-height:1.8em;letter-spacing:0em;`;
      const numStyle = `line-height:1.8em;letter-spacing:0em;color:rgba(0,0,0,0.6);display:inline;flex:0 0 2.2em;width:2.2em;font-size:80%;font-family:${FONT_FAMILY};padding-top:2px;`;
      const pStyle = `text-align:left;text-indent:0em;color:${TEXT_COLOR};font-weight:normal;display:inline;padding:0;margin:0;word-break:break-all;flex-basis:0%;flex-grow:1;`;

      const items = fnItems
        .map(
          (fn) =>
            `<span class="footnote-item" style="${itemStyle}"><span class="footnote-num" style="${numStyle}">[${fn.index}] </span><p style="${pStyle}">${fn.text}</p></span>`,
        )
        .join("\n");

      mdniceFootnotes = `<section class="footnotes-sep" style="${sepStyle}"><span style="${titleStyle}">参考资料</span></section>\n<section class="footnotes" style="${sectionStyle}">${items}</section>`;
    }
  }

  const bodyHTML = renderer.createContainer(
    [
      renderer.buildReadingTime(readingTime),
      htmlContent,
      mdniceFootnotes,
      renderer.buildAddition(),
    ].join("\n"),
  );

  const styledHTML = addInlineStyles(bodyHTML);

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;">
  <section data-tool="mdnice编辑器" style="${STYLES.section};padding:0;max-width:100%;box-sizing:border-box;">${styledHTML}</section>
</body>
</html>`;
}

// ============ 主程序 ============

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 1 || args.includes("--help") || args.includes("-h")) {
    console.log("\n📝 Markdown → 微信公众号草稿（完整内联样式版）\n");
    console.log("用法: vite-node publish-md.ts <article.md> [选项]\n");
    console.log("选项:");
    console.log("  -t, --title <标题>     指定文章标题");
    console.log("  -a, --author <作者>    指定作者");
    console.log("  -d, --digest <摘要>    指定摘要");
    console.log("  -h, --help             显示帮助\n");
    console.log("示例:");
    console.log("  vite-node publish-md.ts article.md");
    console.log('  vite-node publish-md.ts article.md -t "标题" -a "作者"\n');
    process.exit(0);
  }

  if (!WECHAT_APPID || !WECHAT_APPSECRET) {
    console.error("\n❌ 错误: 未配置微信公众号 AppID 或 AppSecret");
    console.error(
      "   请编辑 config.yaml 文件填写 wechat.appId 和 wechat.appSecret",
    );
    console.error("   或设置环境变量 WECHAT_APPID 和 WECHAT_APPSECRET\n");
    process.exit(1);
  }

  const mdFile = args[0];
  if (!fs.existsSync(mdFile)) {
    console.error(`❌ 错误: 文件不存在: ${mdFile}`);
    process.exit(1);
  }

  const titleIndex = args.findIndex((a) => a === "-t" || a === "--title");
  const authorIndex = args.findIndex((a) => a === "-a" || a === "--author");
  const digestIndex = args.findIndex((a) => a === "-d" || a === "--digest");
  const author = authorIndex !== -1 ? args[authorIndex + 1] : DEFAULT_AUTHOR;
  const digest = digestIndex !== -1 ? args[digestIndex + 1] : undefined;

  console.log("\n🚀 开始处理...\n");
  const markdown = fs.readFileSync(mdFile, "utf-8");
  const mdDir = path.dirname(path.resolve(mdFile));
  const extractedTitle = extractTitle(markdown);
  const title = titleIndex !== -1 ? args[titleIndex + 1] : extractedTitle;

  console.log(`📄 文件: ${mdFile}`);
  console.log(`📰 标题: ${title}`);
  console.log(`📝 原文: ${markdown.length} 字符\n`);

  console.log("🔑 连接微信公众平台...");
  const accessToken = await getAccessToken();
  console.log("   ✅ 已连接\n");

  console.log("🖼️  处理图片...");
  const {
    content: processedMarkdown,
    images,
    firstMediaId,
  } = await processImages(markdown, mdDir, accessToken);
  if (images.length > 0) {
    console.log(`   ✅ 共上传 ${images.length} 张图片到微信素材库`);
  } else {
    console.log("   ℹ️  没有本地图片需要上传");
  }
  console.log("");

  console.log("🎨 转换 Markdown → HTML...");
  console.log("   使用样式: 完整内联样式");
  const html = convertToHTML(processedMarkdown);
  console.log(`   ✅ 转换完成 (${html.length} 字符)`);
  console.log("");

  // 使用文章中的第一张图作为封面，如果没有则去素材库获取
  let thumbMediaId = firstMediaId;
  if (thumbMediaId) {
    console.log("📷 使用文章第一张图作为封面");
    console.log("   ✅ 已设置");
  } else {
    console.log("📷 从素材库获取封面图...");
    thumbMediaId = (await getCoverImage(accessToken)) || "";
    if (thumbMediaId) {
      console.log("   ✅ 已获取");
    } else {
      console.log("   ⚠️  没有可用封面图");
    }
  }
  console.log("");

  console.log("📤 发布到草稿箱...");
  const mediaId = await publishDraft(
    accessToken,
    title,
    html,
    thumbMediaId || "",
    { author, digest },
  );
  console.log("   ✅ 发布成功");
  console.log("");

  console.log("🎉 完成!");
  console.log("");
  console.log(`   Media ID: ${mediaId}`);
  console.log(`   标题: ${title}`);
  if (images.length > 0) {
    console.log(`   图片: ${images.length} 张已上传`);
  }
  console.log("");
  console.log("👉 请在微信公众平台「草稿箱」中查看并发布");
  console.log("");
}

main().catch((error: Error) => {
  console.error("\n❌ 错误:", error.message);
  console.error("");
  process.exit(1);
});
