# 研究手记

[**打开个人桌面**](https://hnustdcw.github.io/) · [技术文章](https://hnustdcw.github.io/blog/) · [注意力权重实验](https://hnustdcw.github.io/projects/attention-explorer/#demo) · [推荐分享](https://hnustdcw.github.io/share/) · [维护指南](docs/maintenance.md)

我是 [hnustdcw](https://github.com/hnustdcw)。我在这里写机器学习笔记，也把公式里的细节做成能在浏览器里验证的小实验。最近我在关注**加密流量异常检测**。

<p align="center">
  <a href="docs/desktop.png"><img src="docs/desktop.png" width="75%" alt="桌面首页，左侧是导航，中间是手帐插画和问候卡，右侧是时钟、月历与音乐播放器"></a>
  <a href="docs/mobile.png"><img src="docs/mobile.png" width="21.66%" alt="手机首页，顶部导航下依次是插画、问候、社交入口和最近的文章"></a>
</p>

## 最近在研究什么

**多台设备同时访问同一台服务器，什么时候值得告警？** 一次正常的软件更新也可能产生这样的流量。在无法读取加密内容的情况下，我想弄清楚以下问题。

- **单条流与跨流关系**　只看一条连接的包长、收发方向和时间间隔，能发现哪些异常？把共享端点的多条连接放在一起看，又能补充什么信息？
- **正常行为的变化**　服务升级或用户习惯改变后，怎样更新正常行为的基线，既减少误报，又避免把持续的异常当成常态？
- **跨环境泛化**　如果同一次访问产生的连接同时出现在训练集和测试集中，评估结果会被高估吗？按时间或网络环境划分数据后，结果又会怎样？
- **误报成本**　在相同的检出率下，面对一天的真实流量，分析人员还要排查多少条误报？

## 从一个实验开始

**把值为 0 的键遮住，注意力输出会变吗？**

打开 [注意力权重实验](https://hnustdcw.github.io/projects/attention-explorer/#demo)，保持分数为 `[2, 1, 0]`、值为 `[10, 0, 4]`。取消勾选「键 2 可见」，输出会从 **7.01** 升到 **9.28**。第二个值虽然是 0，它的分数仍然参与 Softmax 的归一化。遮住它后，另外两个键会分到更多权重。

| 想了解的问题 | 文章 |
| --- | --- |
| 分数如何变成权重，掩码改变了哪一步？ | [用三个数字理解 Attention 权重](https://hnustdcw.github.io/blog/attention-softmax/) |
| 解码时缓存了哪些张量，占用多少显存？ | [KV Cache 里到底存了什么](https://hnustdcw.github.io/blog/kv-cache/) |
| 为什么序列建模从循环网络走向自注意力？ | [Transformer 算法背景](https://hnustdcw.github.io/blog/transformer-background/) |

## 桌面上能做什么

- **整理桌面**　打开「桌面设置」切换背景、移动卡片或调整尺寸。保存的布局留在当前浏览器。手机上卡片按阅读顺序排列。
- **边听边读**　点击音乐卡播放《Close To You》钢琴主旋律版。通过站内链接进入文章或项目，右下角的迷你播放器会接着播放。刷新页面后需重新点播。
- **写作与整理**　在[写作页](https://hnustdcw.github.io/write/)导入、预览和导出 Markdown，用[图片工具](https://hnustdcw.github.io/image-toolbox/)批量转换 WebP。草稿保存在浏览器中，导出后仍需提交到仓库才能发布。
- **探索与计时**　搜索[技术博客与链接](https://hnustdcw.github.io/bloggers/)，或在[时钟页](https://hnustdcw.github.io/clock/)使用秒表、计次和倒计时。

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
| 跨页播放与点赞 | [播放器状态](app/music-playback.tsx) · [播放器界面](app/music-player.tsx) · [点赞服务](services/likes/) |

[维护指南](docs/maintenance.md) 收录了文章发布步骤、环境变量、点赞服务测试和[素材署名与使用说明](docs/maintenance.md#素材与参考)。复用项目时，请单独核对录音、模型及其他素材的使用授权。
