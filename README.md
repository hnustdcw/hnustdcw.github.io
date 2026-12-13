# 研究手记

这个项目是可静态发布的个人桌面。它用 Next.js App Router、React、TypeScript、Tailwind CSS 和 Motion。插画是为本项目生成的笔记本静物图。公开站的音乐卡播放《Close To You》钢琴主旋律版，未配置音源时使用项目原创短曲《桌面随想》。

## 第一阶段 · 首页

```mermaid
flowchart LR
  C[站点配置] --> A[导航、插画、社区和内容卡]
  D[浏览器本地日期] --> E[问候、时钟与日历]
  G[CSS 渐变] --> F[可切换的 Canvas 2D]
  A --> H[桌面中心定位与移动端卡片]
  E --> H
  F --> H
```

- [app/scene.tsx](app/scene.tsx) 组装首页。问候、时钟和月历共享同一个本地时间来源，构建阶段先输出稳定的初始值。
- [app/wallpaper.tsx](app/wallpaper.tsx) 把六个色团绘制成透明径向渐变。画布像素比上限为 2，绘制节流到约 6 帧每秒。标签页隐藏时暂停绘制，系统减弱动效时使用静态色团。在「桌面设置」中可以切换动态背景和 CSS 渐变。
- [app/styles.css](app/styles.css) 控制桌面卡片槽位、手机版内容顺序和配色。

## 第二阶段 · 交互

```mermaid
flowchart LR
  S[上次保存的布局] --> R[编辑草稿]
  R -->|拖动和缩放| R
  R -->|保存| T[localStorage]
  R -->|取消| S
  B[播放按钮] --> P[HTMLAudioElement]
  P --> U[状态、进度与错误反馈]
```

- [app/desktop-layout.tsx](app/desktop-layout.tsx) 管理卡片相对桌面中心的默认坐标、尺寸和布局草稿。取消回到原布局，保存才写入本地存储。恢复默认也先进入草稿，仍可取消。旧布局的自定义偏移和尺寸会应用到新的默认坐标，视口变化时会按可用边界调整。
- 进入编辑模式后可拖动卡片上方的把手，也可用右下角的把手调整尺寸。聚焦任一把手后，用方向键移动或改变尺寸，按住 Shift 可加大步长。
- [app/music-playback.tsx](app/music-playback.tsx) 在根布局维护一个音频实例，从浏览器媒体事件同步播放与时长。[首页音乐卡和内页迷你播放器](app/music-player.tsx) 共用此状态。通过站内链接切换页面时保持进度。刷新或新开标签页后，点击播放按钮开始新的播放会话。默认曲目是项目原创的《桌面随想》。

### 《Close To You》音源配置

当前版本以 Carpenters 的录音分离出的伴奏为基础，加入重新演奏的钢琴主旋律，时长约 3 分 41 秒。原曲作者为 Burt Bacharach 和 Hal David。

钢琴音色来自 Alexander Holm 的 [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano)，使用 [Tone.js 提供的采样](https://tonejs.github.io/audio/salamander/)，经过调音、滤波、混响和混音。采样采用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 许可。使用或分发整首曲目需另行确认作品和录音授权。

要在本地使用与公开站一致的曲目，在 `.env.local` 中设置下方变量，然后运行 `npm run build`。路径对应 `public/audio/close-to-you-piano.mp3`，也可换成可直接播放的授权 HTTPS 音频地址。

```dotenv
NEXT_PUBLIC_CLOSE_TO_YOU_AUTHORIZED_SRC=/audio/close-to-you-piano.mp3
```

如果权利方提供官方播放器，将生成的 `iframe` 的 HTTPS `src` 填入 `NEXT_PUBLIC_CLOSE_TO_YOU_EMBED_SRC`。用户点开音乐卡后才加载官方播放器，播放和试听权限由平台处理。两个变量同时设置时优先使用授权音频文件。两项都留空时使用《桌面随想》。

GitHub Pages 使用构建时的配置。在发布仓库的 Actions 变量中设置相应的同名变量。配置值会进入公开静态页面。使用《Close To You》的音频文件时，播放器设置 `preload="none"`，点击后才开始播放。

## 第三阶段 · 内容和部署

```mermaid
flowchart LR
  W[写作页的本机草稿] --> M[导出 Markdown]
  M -->|加入仓库| A[content/articles]
  A --> R[列表与详情]
  D[本地类型化数据] --> R
  D --> S[资源搜索]
  R --> X[静态导出 out]
  S --> X
  T[浏览器时钟和注意力演示] --> R
  Y[外部 Python 服务] -->|嵌入地址| R
  X --> G[GitHub Pages]
```

- [app/content.ts](app/content.ts) 集中维护站名、插画、社区链接和资源。首页手帐插画为本项目生成，文件保存在 [public/mint-research-notebook.webp](public/mint-research-notebook.webp)。
- [lib/columns.ts](lib/columns.ts) 和 [lib/projects.ts](lib/projects.ts) 分别维护推荐分享和项目。`/share/` 与首页随机推荐共用列表。收藏仅保存在当前浏览器。文章从 `content/articles/` 读取，[lib/posts.ts](lib/posts.ts) 配置文章主题和封面。
- [app/home-navigation.tsx](app/home-navigation.tsx) 管理侧栏滑动底板和内页导航。[app/desktop-like.tsx](app/desktop-like.tsx) 显示首页、关于页和各篇文章的独立点赞数。
- [文章归档](app/%28main%29/blog/post-list.tsx) 默认按年分组。周视图从周一开始，卡片视图保留主题筛选。[博客与链接](app/%28main%29/bloggers/page.tsx) 的博客列表可以直接替换，链接标签页复用站点资源。搜索框支持同时输入多个关键词，切换分类时保留查询。
- [图片工具](app/%28main%29/image-toolbox/page.tsx) 在浏览器中批量转换 WebP，支持单张下载或打包 ZIP 下载。无法转换的文件会跳过，同名输出自动加序号。写作页的「图片压缩」链接可以进入，手机首页的写作入口在右上角设置里。
- [Live2D](app/live2d-model.tsx) 使用外部运行库和模型，网络异常时支持重试。首页看板娘在宽度至少 1300 px 且支持精准指针时可通过桌面设置开启。独立的 `/live2d/` 页面不受这个开关影响。公开部署前请核对模型与运行库的分发、托管和使用条款。
- [注意力演示](app/%28main%29/projects/attention-demo.tsx) 用稳定的 Softmax 将可见键的分数变成权重，再用权重汇聚三个值。外部推理 Demo 可以在项目数据中配置为 `{ type: "embed", title: "演示名称", url: "https://你的公开演示地址" }`。托管服务需要允许网页嵌入。
- [时钟工具](app/%28main%29/clock/time-tools.tsx) 使用浏览器本地时间显示时钟，用单调时钟计算秒表、计次和倒计时。
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 用 Node.js 24 构建并部署 `out/`。发布目标为 `hnustdcw.github.io`，发布时在对应仓库的 Settings → Pages 中选择 GitHub Actions，再推送到 `main`。

### 共享点赞

[点赞客户端](hooks/usePageLikes.ts) 为每次点击生成随机编号。首页、关于页和每篇文章分开累加，徽章只显示服务端已确认的次数。连点时下方的 +N 表示待确认次数。失败后点击重试会重新发送原编号。刷新时从 sessionStorage 恢复当前标签页未确认的点击。

[计数服务](services/likes/index.ts) 使用每页独立的 SQLite Durable Object。GET 读取总数，POST 每次接收最多 12 个点击编号。唯一主键和插入触发器保证重试不重复计数，保留旧版已入库的赞。服务端只信任实际插入的记录数。此数字是点击总数，不能用作独立访客数。

本地预览单独运行 `npx wrangler@4 dev --cwd services/likes`，使用本机 8787 端口和独立数据库。线上部署用 `npx wrangler@4 deploy --cwd services/likes`。首次部署后在 GitHub Actions 仓库变量中设置 `NEXT_PUBLIC_LIKES_URL` 为 Worker 的 HTTPS 根地址，重新构建主站。无需在前端放置任何密钥。

新增或删除文章时先重新部署 Worker，构建脚本会从文章文件名生成可点赞页面清单。迁移站点域名时还要更新服务端允许的来源。每个来源 IP 每分钟最多提交 40 次写请求。连点可以合并为一批。使用独立测试实例运行 `npx wrangler@4 dev --cwd services/likes --port 8791 --persist-to ../../.preview/counter-qa`，另开终端执行 `node --test services/likes/test.mjs`。页面在重新获得焦点和可见时刷新，活跃页面每 30 秒同步一次。

### 写文章

1. 打开 `/write/`，新建草稿或导入 Markdown。编辑器实时预览正文，也可以切到整篇预览。点「保存草稿」会按 Slug 保存，草稿列表持续在本浏览器自动更新。更新仓库中的文章时，也可直接打开 `/write/<slug>/`，保留原 Slug。封面可以填写 URL 或从本机选择图片。压缩后的本地图片随草稿保存，导出前可将它换成站内路径或图片 URL。
2. 将导出的文件放到 [content/articles/](content/articles/)。文件名为 `slug.md`。正文上方用 `---` 包住 YAML front matter，必填字段为 `title`、`slug`、`topic`、`summary`、`date`。日期用 `YYYY-MM-DD`，Slug 用小写字母、数字和分隔用的短横线。可选字段有 `cover`、文字列表 `tags`、以 `label` 和 `href` 表示的 `sources` 列表。可参考 [KV Cache 文章](content/articles/kv-cache.md)。
3. 运行 `npm run build`，[文章加载器](app/articles.ts) 会检查元数据，按日期排序并生成 `/blog/<slug>/`。保留既有章节的顺序可以维持已有的 `#section-N` 链接。提交到有写权限的仓库并通过 Pages 构建后，文章才可在公开地址访问。

## 本地运行

首页侧栏头像链接到 [个人资料](app/%28main%29/prof/page.tsx)，根据真实文章及可操作项目生成目录。关于页读取 [content/about.md](content/about.md)。原有资料页地址会跳到关于页，原有资源页地址会跳到推荐分享的资源搜索。若站点有可公开展示的备案号，可以在本地 `.env.local` 或 GitHub Actions 仓库变量中填写 `NEXT_PUBLIC_ICP_FILING_NUMBER` 并重新构建，桌面会显示备案卡。

使用 Node.js 24，在项目目录运行 `npm ci` 和 `npm run dev`。静态构建用 `npm run build`。可以用 `python -m http.server 4173 --bind 127.0.0.1 --directory out` 查看导出的网页。

Windows 上构建后会在 `out/` 补齐客户端导航所需的路由分片文件名。GitHub Pages 工作流在 Ubuntu 上运行同一个构建命令。

## 上游参考与素材

参考站是 [lvyovo-wiki.tech](https://lvyovo-wiki.tech/)。本项目独立实现相同类型的功能。阅读参考的 MIT 上游组件包括 [背景](https://github.com/YYsuni/2025-blog-public/blob/main/src/layout/backgrounds/blurred-bubbles.tsx)、[音乐](https://github.com/YYsuni/2025-blog-public/blob/main/src/components/music-card.tsx)、[拖拽](https://github.com/YYsuni/2025-blog-public/blob/main/src/app/%28home%29/home-draggable-layer.tsx)和[时钟](https://github.com/YYsuni/2025-blog-public/blob/main/src/app/%28home%29/clock-card.tsx)。以后如复制其代码，请随代码保留[原 MIT 许可声明](https://github.com/YYsuni/2025-blog-public/blob/main/LICENSE)。

首页英文使用 Averia Gruesa Libre，许可保存在 [public/averia-gruesa-libre-OFL.txt](public/averia-gruesa-libre-OFL.txt)。
