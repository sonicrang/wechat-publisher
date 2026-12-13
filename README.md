# WeChat Publisher

将 Markdown 转换为适合微信公众号的内联 HTML，上传本地图片，并通过微信公众号 API 创建草稿。

> `draft/add` 只会把文章创建到公众号草稿箱，不会向关注者群发。正式发布仍需在微信公众平台中预览、审核并手动发布。

## 功能

- 支持标题、段落、引用、列表、代码块、表格和图片等常用 Markdown 语法
- 自动上传 Markdown 中引用的本地图片，并替换为微信 CDN 地址
- 默认使用文章中的第一张 Markdown 图片作为封面
- 使用深绿与金灰编辑主题，正文保持中性色
- 提供深色代码块和语法高亮
- 保留 Markdown 表格的原始表格结构，不自动转换成卡片或列表
- 有序和无序列表不增加额外左侧缩进，数字或圆点从正文左边界开始
- 通过微信公众号 API 创建草稿，并输出草稿 Media ID

## 环境要求

- Node.js 18 或更高版本
- 已认证的微信公众号
- 微信公众平台中已启用开发者配置
- 当前出口 IP 已加入公众号 API IP 白名单

## 安装

```bash
git clone https://github.com/sonicrang/wechat-publisher.git
cd wechat-publisher
npm install
```

## 配置

复制配置模板：

```bash
cp config.example.yaml config.yaml
```

编辑 `config.yaml`：

```yaml
wechat:
  appId: "your-app-id"
  appSecret: "your-app-secret"

author: "Your Name"
```

也可以通过环境变量提供公众号凭据：

```bash
export WECHAT_APPID="your-app-id"
export WECHAT_APPSECRET="your-app-secret"
```

`config.yaml` 已被 `.gitignore` 排除。不要将 AppSecret、access token 或其他凭据提交到仓库。

## 使用

```bash
npm run publish -- /absolute/path/to/article.md
```

可选参数：

```text
-t, --title <标题>    覆盖 Markdown 中提取的标题
-a, --author <作者>   覆盖 config.yaml 中的默认作者
-d, --digest <摘要>   指定公众号摘要
-h, --help            显示帮助
```

示例：

```bash
npm run publish -- ./article.md \
  --title "文章标题" \
  --author "作者名" \
  --digest "文章摘要"
```

执行流程：

1. 读取 Markdown 并提取标题。
2. 扫描并上传本地 Markdown 图片。
3. 将图片地址替换为微信 CDN 地址。
4. 生成带完整内联样式的 HTML。
5. 使用第一张 Markdown 图片作为封面；没有正文图片时尝试从永久素材库选取封面。
6. 调用微信 `draft/add` 创建草稿并输出 Media ID。

## Markdown 与媒体约束

### 图片

支持标准 Markdown 图片语法：

```markdown
![说明](./images/example.png)
```

相对路径按 Markdown 文件所在目录解析。当前图片扫描器不会上传原始 HTML `<img>` 标签中的本地文件。

第一张识别到的 Markdown 图片会成为封面，同时保持其在正文中的原始位置；工具不会为了封面自动移动或复制正文图片。

### 表格

简单 Markdown 表格保持为 HTML `<table>`，使用自动列宽、深绿表头和轻量分隔线。发布前会去除渲染器生成的单元格 `section` / `span[leaf]` 编辑辅助包装，避免微信编辑态把每段文字画成独立边框；链接、粗体、行内代码等语义标签仍然保留。工具不会在未告知的情况下把表格转换为卡片、列表或其他结构。

四列及以上的宽表仍保留原生表格语义，并使用最小列宽和横向滑动容器，避免把每列压缩到只能逐字换行。微信公众号可能清理部分 overflow CSS，因此 API 回读只能证明滚动样式被保存，最终交互仍需在微信客户端中滑动确认。

### 列表

有序和无序列表不增加相对于正文的额外左侧缩进。发布器本身不再叠加左右内边距，由微信公众号外层正文容器提供约 `20px` 的页面边距；数字或圆点从正文左边界开始，列表内容自然排列在标记之后。

### 代码

代码块使用统一的深色背景和 `highlight.js` 语法高亮，不添加 Mac 窗口圆点或装饰性阴影。代码块保留原始换行并支持横向滑动；行内代码只使用等宽字体和深绿色文字，不使用边框、底色或圆角，跨行时不会出现割裂的标签框。

## 主题

默认主题面向技术长文：

- 大章节与正文强调：深绿 `#193F33` / `#204E40`
- 表头：`#315B4D`
- 章节短线：金灰 `#C3AC7F`
- 正文：`#323634`，`16px / 1.95`
- 页面边距：由微信公众号外层正文容器提供约 `20px`；发布器内容层不重复添加
- 主题色只用于章节标题、整段结论句、链接下划线、引用边线和表头
- 避免大面积高饱和色、固定全局白色背景和装饰性阴影

位图本身的白色背景不会被主题自动转换，深色模式下的白块需要在图片素材层处理。

## 草稿验证

命令成功只代表微信接受了 `draft/add` 请求。重要文章建议使用输出的 Media ID 调用微信 `draft/get` 回读，并检查：

- 标题和正文是否正确
- 封面是否存在
- 正文图片数量是否符合预期
- 图片 URL 是否已替换为微信 CDN 地址
- 关键内联样式是否被微信保留

如果要替换已有草稿，应按“创建新草稿 → 回读验证 → 删除旧草稿”的顺序操作，避免先删除仍可用的版本。

## 项目结构

```text
wechat-publisher/
├── config.example.yaml  # 配置模板
├── config.yaml          # 本地配置，不提交
├── publish-md.ts        # 转换、图片上传和草稿创建入口
├── package.json
├── tsconfig.json
└── src/doocs-md/        # 本地使用的 doocs/md 核心代码
```

## 上游项目与接口

- [doocs/md](https://github.com/doocs/md)
- [marked](https://marked.js.org/)
- [highlight.js](https://highlightjs.org/)
- [微信公众号新增草稿 API](https://developers.weixin.qq.com/doc/offiaccount/Draft_Box/Add_draft.html)
- [微信公众号获取草稿 API](https://developers.weixin.qq.com/doc/offiaccount/Draft_Box/Get_draft.html)
