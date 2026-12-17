# Particle Blog

`particledma.top/blog/` 的博客页面：DMA 科普、逆向与工程笔记。纯静态 HTML / CSS / JS，没有构建步骤，推送到 `master` 分支后 GitHub Pages 会自动发布。

博客采用暗色背景、柔和粉色和系统无衬线字体。实时玻璃效果只保留在顶栏。

## 文件结构

```
blog/
├── index.html                  图文卡片网格、搜索与标签筛选
├── posts.js                    文章索引数据（window.BLOG_POSTS）
├── assets/
│   ├── blog.css                全站共享样式（字体声明、暗色粉玻璃材质与排版）
│   ├── blog.js                 语言切换、文章列表渲染、URL 筛选状态、阅读进度条
│   ├── noise.svg               背景细颗粒纹理
│   └── fonts/                  自托管字体与 OFL 许可文本（见 fonts/README.md）
├── posts/
│   └── post-template.html      文章页模板（不会被列表收录，仅作复制起点）
└── README.md
```

页面引用的资源：`../media/logo.png`（导航栏与 favicon）、`assets/fonts/`（自托管字体）。

## 字体与视觉

- 标题使用基于 IBM Plex Sans SC 600 的本地子集，未覆盖的汉字回退到系统字体。正文保持系统无衬线字体。
- 代码使用本地 Geist Mono 400–600，许可见 `assets/fonts/OFL-geistmono.txt`。
- 首页文章卡片按发布日期倒序排列，桌面每行三张，平板两张，手机一张。每张显示封面、标题、摘要、第一个标签和日期。搜索和标签下拉菜单的选择写入 `?q=` 和 `?tag=`，刷新后保留。

## 合作伙伴

在 `index.html` 的 `id="friends"` 容器中，按展示顺序添加链接。普通友链可参考 SensoryDMA，付费推广链接在 `rel` 中额外添加 `sponsored`。

```html
<a href="https://sensory.ac/" target="_blank" rel="noopener noreferrer"><img src="media/sensorydma.png" width="28" height="28" alt=""> SensoryDMA</a>
```

## 新增一篇文章

1. 复制 `blog/posts/post-template.html`，在同目录改名为 `<slug>.html`，例如 `first-post.html`。文件名只用小写字母、数字和连字符。
2. 打开新文件，修改：
   - `<title>` 与两个 `<meta name="description">`
   - 文章头部中英文标题（`data-lang="zh"` / `data-lang="en"`）、日期、标签、阅读时长
   - 两个 `.prose` 块里的正文；只写一种语言时删掉另一种语言的整块即可
   - 模板顶部的使用说明注释可以整段删除
3. 打开 `blog/posts.js`，在数组里加入一条记录：

   ```js
   window.BLOG_POSTS = [
       {
           slug: "first-post",
           date: "2026-12-20",
           tags: ["科普"],
           cover: "media/covers/transfer.webp",
           title: { zh: "DMA 到底是什么", en: "What is DMA, really" },
           excerpt: { zh: "一句话介绍这篇文章。", en: "One sentence about this post." }
       }
   ];
   ```

4. `git add`、`git commit`、`git push`，等 GitHub Pages 更新后访问 `https://particledma.top/blog/`。

### posts.js 字段

| 字段 | 必填 | 说明 |
|------|------|------|
| `slug` | 是 | 文章文件名（不含 `.html`），对应 `blog/posts/<slug>.html` |
| `date` | 是 | 发布日期 `YYYY-MM-DD`，文章按日期倒序排列，日期按当前语言格式化显示 |
| `title` | 是 | `{ zh, en }`，只写一种语言时可省略另一种 |
| `excerpt` | 否 | 文章摘要，格式同 `title` |
| `cover` | 否 | 封面相对路径，建议 960 × 540 像素，居中裁切。留空使用默认数据流插图。 |
| `tags` | 否 | 标签键数组。中英文名称在 `assets/blog.js` 的 `TAG_LABELS` 中维护，未配置时显示原值。文章页用 `data-tag-key="科普"` 引用同一套翻译 |

## 中英文切换

- 界面文字在 `assets/blog.js` 的 `I18N` 对象里维护；`data-i18n` 标记需要翻译的元素。
- 首次访问默认英文，右上角地球图标的下拉菜单可切换 English 和简体中文，选择保存在浏览器 `localStorage`。
- 文章页正文用 `data-lang="zh"` / `data-lang="en"` 区分两种语言，切换时自动显示对应的一份。
- 文章页的 `// EOF` 等装饰性文本不随语言变化。

## 本地预览

博客只通过 `<script>` 加载 `posts.js`，不依赖后端接口，直接双击 `blog/index.html` 也能看。想要更接近线上的路径效果，可以在仓库根目录启动任意静态服务器：

```powershell
npx serve .
# 然后访问 http://localhost:3000/blog/
```
