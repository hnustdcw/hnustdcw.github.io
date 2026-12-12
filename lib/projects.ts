export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  features: string[];
  year: number;
  tags: string[];
  cover: string;
  article?: string;
  repository?: string;
  demo?: { type: "attention" } | { type: "embed"; url: string; title: string };
  planned?: boolean;
};

export const projects: Project[] = [
  {
    slug: "attention-explorer",
    title: "注意力权重实验",
    summary: "调整三个键的分数和掩码，观察 Softmax 权重与注意力输出。",
    description: "用三个可见键的简化场景，把归一化、掩码和加权汇聚放进同一张可操作的实验面板。",
    features: ["用减去最大值的方式计算稳定 Softmax", "切换键的可见性并重新计算权重", "对照初始样例复算加权和"],
    year: 2026,
    tags: ["注意力", "前端交互"],
    cover: "/model-landscape.webp",
    article: "attention-softmax",
    repository: "https://github.com/hnustdcw/hnustdcw.github.io",
    demo: { type: "attention" },
  },
  {
    slug: "reading-index",
    title: "研究笔记检索",
    summary: "规划一个按主题、关键词和出处查找研究笔记的索引。",
    description: "用这张项目页保留检索工具的范围，后续可接入真实笔记与检索演示。",
    features: ["按主题或原始资料筛选笔记", "从结果返回原文章的对应章节"],
    year: 2026,
    tags: ["检索", "前端交互"],
    cover: "/mint-research-notebook.webp",
    planned: true,
  },
  {
    slug: "training-curves",
    title: "训练曲线面板",
    summary: "规划一组用来比较实验配置、损失和验证指标的可视化。",
    description: "后续可载入实验导出的训练日志，在同一时间轴比较多组运行。",
    features: ["并排查看训练与验证曲线", "保留曲线对应的实验配置"],
    year: 2026,
    tags: ["可视化", "机器学习"],
    cover: "/desktop-notebook.webp",
    planned: true,
  },
];
