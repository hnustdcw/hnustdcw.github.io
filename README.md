# 研究手记

[**打开个人桌面**](https://hnustdcw.github.io/) · [技术文章](https://hnustdcw.github.io/blog/) · [注意力权重实验](https://hnustdcw.github.io/projects/attention-explorer/#demo) · [推荐分享](https://hnustdcw.github.io/share/) · [维护指南](docs/maintenance.md)

我是 [hnustdcw](https://github.com/hnustdcw)。我把机器学习笔记和交互实验放在同一张桌面上。读到一个公式时，你可以直接改动输入，看看结果为什么会变。

<p align="center">
  <a href="docs/desktop.png"><img src="docs/desktop.png" width="75%" alt="桌面首页，左侧是导航，中间是手帐插画和问候卡，右侧是时钟、月历与音乐播放器"></a>
  <a href="docs/mobile.png"><img src="docs/mobile.png" width="21.66%" alt="手机首页，顶部导航下依次是插画、问候、社交入口和最近的文章"></a>
</p>

## 从一个实验开始

**一个位置的值是 0，它还能影响注意力输出吗？**

打开 [注意力权重实验](https://hnustdcw.github.io/projects/attention-explorer/#demo)，点击「重置样例」。三个值固定为 `[10, 0, 4]`，接下来只操作键 2。

| 依次操作 | 键 2 的权重 | 注意力输出 |
| --- | ---: | ---: |
| 保持初始分数 `[2, 1, 0]` | 24.5% | 7.01 |
| 把键 2 的分数从 1 拖到 4 | 86.7% | 1.24 |
| 取消勾选键 2 的「可见」 | 0.0% | 9.28 |

键 2 的值始终为 0，分到的权重越多，留给另外两个位置的权重就越少。遮住键 2 后，Softmax 只在键 1 和键 3 之间分配权重，输出随之回升。[查看实验代码](app/%28main%29/projects/attention-demo.tsx)

| 想了解的问题 | 文章 |
| --- | --- |
| 分数如何变成权重，掩码改变了哪一步？ | [用三个数字理解 Attention 权重](https://hnustdcw.github.io/blog/attention-softmax/) |
| 解码时缓存了哪些张量，占用多少显存？ | [KV Cache 里到底存了什么](https://hnustdcw.github.io/blog/kv-cache/) |
| 为什么序列建模从循环网络走向自注意力？ | [Transformer 算法背景](https://hnustdcw.github.io/blog/transformer-background/) |

## 最近更新

- **资源收藏**　点击首页「随机推荐」会跳到对应的资源卡并高亮显示。试着收藏 [GQA 论文](https://hnustdcw.github.io/share/#resource-gqa)，再切到「我的收藏」找回它。收藏保存在当前浏览器。
- **多关键词搜索**　打开[博客与链接](https://hnustdcw.github.io/bloggers/)，在「链接」里搜 `Transformer 论文`，就能找到《Attention Is All You Need》。切换到「博客」时，搜索词会保留。
- **连续点赞**　首页、[关于页](https://hnustdcw.github.io/about/)和每篇文章分别累计点赞次数。红心徽标显示服务端确认的总数，`+N` 表示还有 N 次点击等待确认。网络中断后重试，同一次点击只计一次。[查看计数原理](docs/maintenance.md#共享点赞)
- **跨页播放**　在[个人桌面](https://hnustdcw.github.io/)点播《Close To You》钢琴主旋律版，通过站内链接进入文章或项目，右下角的迷你播放器会接着播放。刷新页面或打开新标签页后需重新点播。
- **批量处理配图**　把 PNG、JPEG 或 WebP 拖入[图片工具](https://hnustdcw.github.io/image-toolbox/)，设置画质和最大宽度，点击「全部转换」。图片在浏览器中处理，可逐张下载 WebP，也可选择「下载全部（ZIP）」。

## 使用桌面

- **整理布局**　打开「桌面设置」切换背景、移动卡片或调整尺寸。聚焦编辑把手后也能用方向键微调。保存的布局留在当前浏览器，手机按阅读顺序排列卡片。
- **写作与发布**　在[写作页](https://hnustdcw.github.io/write/)导入、预览和导出 Markdown。草稿保存在浏览器里。要公开文章，按[发布步骤](docs/maintenance.md#写作与发布)把导出文件加入仓库并部署。
- **计时**　点击桌面时钟进入[时钟页](https://hnustdcw.github.io/clock/)，可以使用秒表、计次和倒计时。

## 本地运行

主站采用 Next.js App Router、React、TypeScript、Tailwind CSS 和 Motion。建议与部署工作流一样使用 Node.js 24 和 npm。

```sh
git clone https://github.com/hnustdcw/hnustdcw.github.io.git
cd hnustdcw.github.io
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000/)。不配置环境变量时，音乐卡使用原创短曲《桌面随想》。本地共享点赞需[单独启动 Worker](docs/maintenance.md#共享点赞)。

### 预览静态站点

停止开发服务器，在项目根目录运行以下命令。第二条命令使用 Python 3 提供本地静态文件服务。

```sh
npm run build
python -m http.server 4173 --bind 127.0.0.1 --directory out
```

访问 [127.0.0.1:4173](http://127.0.0.1:4173/)。推送至 `main` 后，[GitHub Actions](.github/workflows/deploy.yml) 会构建并发布 `out/` 到 GitHub Pages。

## 修改入口

| 想改什么 | 从这里开始 |
| --- | --- |
| 站名、简介、插画、音乐和社交链接 | [站点配置](app/content.ts) · [关于网站](content/about.md) |
| 卡片排布、动效和配色 | [首页](app/scene.tsx) · [布局](app/desktop-layout.tsx) · [背景](app/wallpaper.tsx) · [样式](app/styles.css) |
| 文章、项目与推荐 | [Markdown 文章](content/articles/) · [项目数据](lib/projects.ts) · [分享数据](lib/columns.ts) |
| 资源筛选、收藏与图片转换 | [推荐分享](app/%28main%29/share/page.tsx) · [博客与链接](app/%28main%29/bloggers/page.tsx) · [图片工具](app/%28main%29/image-toolbox/page.tsx) |
| 跨页播放 | [播放器状态](app/music-playback.tsx) · [播放器界面](app/music-player.tsx) |
| 点赞计数与重试 | [客户端队列](hooks/usePageLikes.ts) · [计数服务](services/likes/index.ts) · [本地测试](services/likes/test.mjs) |

[维护指南](docs/maintenance.md) 收录了文章发布步骤、环境变量、点赞服务测试和[素材署名与使用说明](docs/maintenance.md#素材与参考)。复用项目时，请单独核对录音、模型及其他素材的使用授权。
