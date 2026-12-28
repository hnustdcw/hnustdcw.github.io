export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  features: string[];
  year: number;
  tags: string[];
  cover: string;
  teamRole?: string;
  article?: string;
  repository?: string;
  demo?: { type: "attention" } | { type: "embed"; url: string; title: string; instructions?: string };
  planned?: boolean;
};

// Team projects introduce the contributor before the embedded demo.
export function projectDemoHref(project: Project) {
  return `/projects/${project.slug}/${project.demo?.type === "attention" ? "#demo" : ""}`;
}

export const projects: Project[] = [
  {
    slug: "da-agent",
    title: "DA-Agent 智能数据治理工作台",
    summary: "用合成数据查看数据画像、诊断异常并生成治理报告。",
    description: "检查数据质量，定位异常记录，对比治理前后的变化。",
    teamRole: "Vue 3 前端开发与 FastAPI 接口联调",
    features: [
      "实现任务进度追踪，断线后可按任务编号恢复查询。",
      "将数据画像和诊断结果呈现为图表，支持对比处理前后的数据。",
      "实现 JSON 和 Markdown 报告导出。",
    ],
    year: 2026,
    tags: ["数据治理", "前端交互", "Vue 3"],
    cover: "",
    demo: {
      type: "embed",
      title: "合成数据演示",
      url: "https://zhonglvhuang-stack.github.io/DA-Agent/",
      instructions: "任选一组合成数据，点击「开始治理」，再选「自动预演」。演示在浏览器内运行，无需上传文件或调用模型。",
    },
  },
  {
    slug: "attention-explorer",
    title: "注意力权重实验",
    summary: "调整三个键的分数和掩码，观察 Softmax 权重与注意力输出。",
    description: "用三个可见键的简化场景，把归一化、掩码和加权汇聚放进同一张可操作的实验面板。",
    features: ["用减去最大值的方式计算稳定 Softmax", "切换键的可见性并重新计算权重", "对照初始样例复算加权和"],
    year: 2026,
    tags: ["注意力", "前端交互"],
    cover: "/images/columns/model-landscape.webp",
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
    cover: "/images/columns/mint-research-notebook.webp",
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
    cover: "/images/columns/desktop-notebook.webp",
    planned: true,
  },
];
