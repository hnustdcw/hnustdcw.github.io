# 研究手记维护指南

[返回项目首页](../README.md) · [在线站点](https://hnustdcw.github.io/) · [部署记录](https://github.com/hnustdcw/hnustdcw.github.io/actions/workflows/deploy.yml)

主站构建为静态文件，GitHub Pages 负责托管。桌面布局、写作草稿和收藏保存在浏览器中。跨访客共享的点赞次数由独立的 Cloudflare Worker 维护。

## 写作与发布

1. 打开[写作页](https://hnustdcw.github.io/write/)新建草稿或导入 Markdown。保存草稿后可以在同一个浏览器继续编辑。要更新已有文章，可以从 `/write/<slug>/` 打开，保留原来的 slug 和已有章节顺序，以保持文章地址和 `#section-N` 锚点稳定。
2. 导出 Markdown，放入 [content/articles/](../content/articles/)。文件名必须为 `<slug>.md`，slug 由小写字母、数字和分隔用的短横线组成。若选了本机封面，先将图片放进 `public/` 再填写站内路径，或使用公开图片地址。
3. 运行 `npm run build`。[文章加载器](../app/articles.ts) 会[校验文章](../app/article-format.ts)、按日期排序，生成首页最新文章、归档和详情。按 [README 的预览步骤](../README.md#预览静态站点) 检查 `/blog/<slug>/` 能否直接访问。
4. 若开启了共享点赞，新增、删除或重命名文章时请先[更新 Worker](#共享点赞) 的页面清单。将内容文件和图片提交到仓库，推送到 `main` 后检查 Pages 工作流。只有部署成功后，公开站才会更新。

以 `attention-example.md` 为例，正文前用两行 `---` 包住 YAML 元数据。

```markdown
---
title: "从掩码理解注意力"
slug: "attention-example"
topic: "注意力"
summary: "比较屏蔽一个键前后的权重和输出。"
date: "2026-12-13"
---

## 实验设置

固定三个值，只改变第二个键的可见性。
```

上面五个字段和正文均为必填项。可选字段包括 `cover`、字符串列表 `tags` 和每项包含 `label`、`href` 的 `sources` 列表。完整示例见 [KV Cache 文章](../content/articles/kv-cache.md)。新增主题时同步检查[归档筛选项](../lib/posts.ts)。

## 桌面和内容

- [app/scene.tsx](../app/scene.tsx) 组装首页。问候、时钟和月历共享同一个本地时间来源，构建阶段先输出稳定的初始值。
- [app/wallpaper.tsx](../app/wallpaper.tsx) 把六个色团绘制成透明径向渐变。画布像素比上限为 2，绘制节流到约 6 帧每秒。标签页隐藏时暂停绘制，系统减弱动效时使用静态色团。在「桌面设置」中可以切换动态背景和 CSS 渐变。
- [app/desktop-layout.tsx](../app/desktop-layout.tsx) 管理卡片相对桌面中心的默认坐标、尺寸和布局草稿。取消回到原布局，保存才写入本地存储。恢复默认也先进入草稿，仍可取消。旧布局的自定义偏移和尺寸会应用到新的默认坐标，视口变化时会按可用边界调整。
- 进入编辑模式后可拖动卡片上方的把手，也可用右下角的把手调整尺寸。聚焦任一把手后，用方向键移动或改变尺寸，按住 Shift 可加大步长。
- [app/home-navigation.tsx](../app/home-navigation.tsx) 管理侧栏滑动底板和内页导航。[app/desktop-like.tsx](../app/desktop-like.tsx) 显示首页、关于页和各篇文章的独立点赞数。
- [首页侧栏头像](../app/home-navigation.tsx) 链接到[个人资料](../app/%28main%29/prof/page.tsx)，关于页读取 [content/about.md](../content/about.md)。旧地址 `/profile/` 和 `/resources/` 分别跳转到关于页和推荐分享的资源搜索区。
- [文章归档](../app/%28main%29/blog/post-list.tsx) 默认按年分组。周视图从周一开始，卡片视图保留主题筛选。[博客与链接](../app/%28main%29/bloggers/page.tsx) 的博客列表可以直接替换，链接标签页复用站点资源。搜索框支持同时输入多个关键词，切换分类时保留查询。
- [图片工具](../app/%28main%29/image-toolbox/page.tsx) 在浏览器中批量转换 WebP，支持单张下载或打包 ZIP 下载。无法转换的文件会跳过，同名输出自动加序号。写作页的「图片压缩」链接可以进入，手机首页的写作入口在右上角设置里。
- [时钟工具](../app/%28main%29/clock/time-tools.tsx) 使用浏览器本地时间显示时钟，用单调时钟计算秒表、计次和倒计时。
- [推荐分享](../lib/columns.ts) 和首页随机推荐共用一组数据。收藏保存在当前浏览器。
- [项目列表](../lib/projects.ts) 区分可操作项目和规划中的项目。[注意力实验](../app/%28main%29/projects/attention-demo.tsx) 在浏览器里计算 Softmax 和加权和。需要 Python 推理时，将服务独立部署并允许站点嵌入，再把项目的 `demo` 设置为 `{ type: "embed", title: "演示名称", url: "https://example.org/demo/" }`。

## 音乐与跨页播放

[根布局](../app/layout.tsx) 中的[共享播放器](../app/music-playback.tsx) 持有单个 `HTMLAudioElement`。首页音乐卡和内页迷你播放器[共用状态和控制按钮](../app/music-player.tsx)。新加站内入口时使用 Next.js 的 `Link`，让音频实例在客户端导航期间保持挂载。硬刷新和新标签页会开启新的播放会话。

在根目录的 `.env.local` 中配置与公开站一致的钢琴主旋律版。

```dotenv
NEXT_PUBLIC_CLOSE_TO_YOU_AUTHORIZED_SRC=/audio/close-to-you-piano.mp3
```

[曲目选择逻辑](../app/content.ts) 按以下优先级生效。

1. `NEXT_PUBLIC_CLOSE_TO_YOU_AUTHORIZED_SRC` 接受已获授权的站内路径或可直接播放的 HTTPS 音频地址。站内路径对应 `public/audio/` 下的文件。音乐卡设置 `preload="none"`，访客主动点击后才播放。
2. 只有官方嵌入播放器时，清空上面的变量，将官方 `iframe` 的 HTTPS 地址填入 `NEXT_PUBLIC_CLOSE_TO_YOU_EMBED_SRC`。访客点击后才加载，实际播放权限由平台决定。
3. 两项均为空时播放项目原创短曲《桌面随想》。

修改配置后重启开发服务器或重新构建。切换播放器配置不会从静态产物中移除 `public/` 下的文件。自行部署时请检查所发布的素材范围。

## 共享点赞

[点赞客户端](../hooks/usePageLikes.ts) 为每次点击生成随机编号。首页、关于页和每篇文章分开累加，徽章只显示服务端已确认的次数。连点时下方的 +N 表示待确认次数。失败后点击重试会重新发送原编号。刷新时从 sessionStorage 恢复当前标签页未确认的点击。

[计数服务](../services/likes/index.ts) 使用每页独立的 SQLite Durable Object。GET 读取总数，POST 每次接收最多 12 个点击编号。唯一主键和插入触发器保证重试不重复计数，保留旧版已入库的赞。服务端只信任实际插入的记录数。此数字是点击总数，不能用作独立访客数。

### 本地开发

在项目根目录另开一个终端运行 Worker。本机的 `localhost` 和 `127.0.0.1` 页面会连接 `http://127.0.0.1:8787`，使用独立的本地数据库。

```sh
npx wrangler@4 dev --cwd services/likes
```

运行写入测试时，另用一个隔离实例，在两个终端分别执行以下命令。请勿对生产服务执行测试。

```sh
npx wrangler@4 dev --cwd services/likes --port 8791 --persist-to ../../.preview/counter-qa
```

```sh
node --test services/likes/test.mjs
```

### 更新 Worker

在有部署权限的环境运行 `npx wrangler@4 deploy --cwd services/likes`。[构建脚本](../services/likes/pages.mjs) 会按文章文件名生成可点赞页面清单。随后把 Worker 的 HTTPS 根地址设置为主站构建变量 `NEXT_PUBLIC_LIKES_URL`。更换主站域名时同步更新[服务端允许的来源](../services/likes/index.ts)。

[Worker 配置](../services/likes/wrangler.jsonc) 对每个来源 IP 设置每分钟 40 次写请求的限制。客户端会合并连点，页面重新获得焦点和可见时刷新总数，活跃时每 30 秒同步一次。

## GitHub Pages

- 在仓库的 **Settings → Pages** 中选择 **GitHub Actions**。[工作流](../.github/workflows/deploy.yml) 使用 Node.js 24、`npm ci` 和 `npm run build`，仅上传 `out/`。也可以在 Actions 页面手动触发部署。
- 在 **Settings → Secrets and variables → Actions → Variables** 中按需配置上面的音频和点赞变量，以及可选的 `NEXT_PUBLIC_ICP_FILING_NUMBER`。这些值会进入浏览器可读的静态文件，勿填写密钥。修改变量后重新运行工作流。
- [Next.js 配置](../next.config.ts) 启用静态导出和尾斜杠路由。[构建后脚本](../scripts/normalize-static-segments.mjs) 会在 Windows 上补齐客户端导航所需的路由分片文件名。
- 发布后从首页进入文章再返回，核对音频进度连续。另开标签页直达文章，检查图片、章节锚点和项目演示。

## 素材与参考

当前版本以 Carpenters 的录音分离出的伴奏为基础，加入重新演奏的钢琴主旋律，时长约 3 分 41 秒。原曲作者为 Burt Bacharach 和 Hal David。

钢琴音色来自 Alexander Holm 的 [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano)，使用 [Tone.js 提供的采样](https://tonejs.github.io/audio/salamander/)，经过调音、滤波、混响和混音。采样采用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 许可。使用或分发整首曲目需另行确认作品和录音授权。

首页手帐插画为本项目生成，见 [mint-research-notebook.webp](../public/mint-research-notebook.webp)。首页英文使用 Averia Gruesa Libre，许可保存在 [public/averia-gruesa-libre-OFL.txt](../public/averia-gruesa-libre-OFL.txt)。

[Live2D](../app/live2d-model.tsx) 使用外部运行库和模型，网络异常时支持重试。首页看板娘在宽度至少 1300 px 且支持精准指针时可通过桌面设置开启。独立的 `/live2d/` 页面不受这个开关影响。公开部署前请核对模型与运行库的分发、托管和使用条款。

参考站是 [lvyovo-wiki.tech](https://lvyovo-wiki.tech/)。本项目独立实现相同类型的功能。阅读参考的 MIT 上游组件包括 [背景](https://github.com/YYsuni/2025-blog-public/blob/main/src/layout/backgrounds/blurred-bubbles.tsx)、[音乐](https://github.com/YYsuni/2025-blog-public/blob/main/src/components/music-card.tsx)、[拖拽](https://github.com/YYsuni/2025-blog-public/blob/main/src/app/%28home%29/home-draggable-layer.tsx)和[时钟](https://github.com/YYsuni/2025-blog-public/blob/main/src/app/%28home%29/clock-card.tsx)。以后如复制其代码，请随代码保留[原 MIT 许可声明](https://github.com/YYsuni/2025-blog-public/blob/main/LICENSE)。
