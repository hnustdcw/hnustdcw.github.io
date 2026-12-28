const closeToYouSource = process.env.NEXT_PUBLIC_CLOSE_TO_YOU_AUTHORIZED_SRC?.trim();
const closeToYouEmbed = process.env.NEXT_PUBLIC_CLOSE_TO_YOU_EMBED_SRC?.trim();

export type MusicTrack =
  | { kind: "audio"; title: string; src: string; preload: "none" | "metadata" }
  | { kind: "embed"; title: string; src: string };

const track: MusicTrack = closeToYouSource
  ? { kind: "audio", title: "Close To You", src: closeToYouSource, preload: "none" }
  : closeToYouEmbed?.startsWith("https://")
    ? { kind: "embed", title: "Close To You", src: closeToYouEmbed }
    : { kind: "audio", title: "桌面随想", src: "/desktop-soundscape.mp3", preload: "metadata" };

// The first question is also the desktop shortcut to the profile.
export const research = {
  focus: "网络流量异常检测",
  questions: [
    {
      title: "异常事件从哪一刻开始？",
      detail: "当数据标签、活动日志和首次确认异常的时间不一致，应该从何时开始计算告警延迟？",
    },
    {
      title: "怎样及早发现异常，同时减少误报？",
      detail: "每天能处理的误报数量有限，哪些早期信号值得触发告警？",
    },
    {
      title: "换一个网络环境，判断还可靠吗？",
      detail: "设备、服务和通信习惯发生变化后，哪些特征依然能区分异常流量与正常流量？",
    },
  ],
} as const;

export const site = {
  name: "研究手记",
  title: "hnustdcw",
  description: `关注${research.focus}，记录机器学习笔记与交互实验。`,
  artwork: "/mint-research-notebook.webp",
  artworkAlt: "薄荷绿桌面上的暖白研究手帐，旁边有铅笔、透明尺和浅黄色棱镜",
  track,
  filingNumber: process.env.NEXT_PUBLIC_ICP_FILING_NUMBER?.trim(),
  community: [
    { label: "GitHub", icon: "code", href: "https://github.com/hnustdcw" },
    { label: "B 站 · 学习课程", icon: "video", href: "https://www.bilibili.com/video/BV1ej1EBWEWu/?p=2" },
  ],
} as const;

export const resources = [
  { slug: "attention-paper", topic: "LLM", title: "Attention Is All You Need", category: "论文", description: "Transformer 的原始架构、缩放点积注意力公式和复杂度对照。", href: "https://arxiv.org/abs/1706.03762" },
  { slug: "kv-docs", topic: "LLM", title: "KV Cache 文档", category: "文档", description: "不同缓存策略的内存、速度和使用限制。", href: "https://huggingface.co/docs/transformers/kv_cache" },
  { slug: "desktop-blog", topic: "Frontend", title: "2025 Blog 模板", category: "开源", description: "桌面式博客的公开上游，适合阅读 Canvas、拖拽、时钟和播放器实现。", href: "https://github.com/YYsuni/2025-blog-public" },
  { slug: "motion-drag", topic: "Frontend", title: "Motion 拖拽指南", category: "文档", description: "自由拖拽、约束与手柄控制的 React 用法。", href: "https://motion.dev/docs/react-drag" },
  { slug: "transformer-video", topic: "LLM", title: "Transformer 算法背景", category: "课程", description: "RNN 与 LSTM 的背景，以及原版 Transformer 的主要组件。", href: "https://www.bilibili.com/video/BV1ej1EBWEWu/?p=2" },
] as const;
