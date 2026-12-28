import { resources } from "../app/content";

export const columnTags = ["全部", "本站", "工具与方法", "论文", "文档", "课程", "开源", "OS", "LLM", "ML", "DB", "IoT", "Backend", "Frontend", "Domain", "编程语言", "学习方法", "Track"] as const;

export type ColumnTag = (typeof columnTags)[number];

export type ColumnItem = {
  slug: string;
  title: string;
  description: string;
  cover: string;
  tags: Exclude<ColumnTag, "全部">[];
  url: string;
};

export const columns: ColumnItem[] = [
  {
    slug: "transformer-notes",
    title: "Transformer 学习路线",
    description: "从序列建模的难点出发，串起自注意力、位置编码和模型结构。",
    cover: "/images/columns/mint-research-notebook.webp",
    tags: ["本站", "LLM", "Track"],
    url: "/blog/transformer-background/",
  },
  {
    slug: "inference-notes",
    title: "大模型推理笔记",
    description: "理解解码过程、KV Cache 的显存开销与重复计算。",
    cover: "/images/columns/model-landscape.webp",
    tags: ["本站", "LLM", "Backend"],
    url: "/blog/kv-cache/",
  },
  {
    slug: "attention-lab",
    title: "注意力可视化实验",
    description: "在浏览器里调整键的分数和掩码，观察 Softmax 权重随输入变化。",
    cover: "/images/columns/desktop-notebook.webp",
    tags: ["本站", "工具与方法", "Frontend"],
    url: "/projects/attention-explorer/#demo",
  },
  {
    slug: "attention-softmax",
    title: "用三个数字理解 Attention 权重",
    description: "从相似度、缩放和 Softmax 出发，手算一次注意力汇聚。",
    cover: "",
    tags: ["本站", "ML", "LLM"],
    url: "/blog/attention-softmax/",
  },
  {
    slug: "python-tutorial",
    title: "Python 官方教程",
    description: "从列表、函数和模块开始，练习编写可以复用的 Python 程序。",
    cover: "",
    tags: ["编程语言", "文档"],
    url: "https://docs.python.org/zh-cn/3/tutorial/",
  },
  {
    slug: "pytorch-tips",
    title: "PyTorch 张量与训练入门",
    description: "PyTorch 官方教程串联张量、自动微分、训练和模型保存。",
    cover: "",
    tags: ["ML", "编程语言"],
    url: "https://docs.pytorch.org/tutorials/beginner/basics/intro.html",
  },
  {
    slug: "frontend-notes",
    title: "Next.js 前端工程化",
    description: "查阅 App Router 的路由、渲染和部署指南。",
    cover: "",
    tags: ["文档", "工具与方法", "Frontend"],
    url: "https://nextjs.org/docs/app",
  },
  {
    slug: "math-basics",
    title: "线性代数基础速查",
    description: "从向量、基和矩阵变换建立线性代数的几何直觉。",
    cover: "",
    tags: ["学习方法", "Track"],
    url: "https://www.3blue1brown.com/topics/linear-algebra",
  },
  {
    slug: "paper-notes",
    title: "Transformer 课程与论文",
    description: "通过 Stanford CS25 课程逐步阅读 Transformer 相关工作。",
    cover: "",
    tags: ["课程", "LLM", "Track"],
    url: "https://web.stanford.edu/class/cs25/",
  },
  {
    slug: "gqa",
    title: "GQA 论文",
    description: "比较多头、多查询和分组查询注意力如何共享键与值。",
    cover: "",
    tags: ["论文", "LLM"],
    url: "https://arxiv.org/abs/2305.13245",
  },
  {
    slug: "mit-os",
    title: "MIT 6.1810 操作系统",
    description: "跟随 MIT 的操作系统课程，学习进程、内存管理和文件系统。",
    cover: "",
    tags: ["课程", "OS"],
    url: "https://pdos.csail.mit.edu/6.1810/",
  },
  {
    slug: "cmu-database",
    title: "CMU 15-445 数据库系统",
    description: "从数据存储、索引和查询执行，逐步学到事务与并发控制。",
    cover: "",
    tags: ["课程", "DB", "Backend"],
    url: "https://15445.courses.cs.cmu.edu/",
  },
  {
    slug: "esp32",
    title: "ESP32 开发入门",
    description: "用 ESP-IDF 配置工具链，编译、烧录并查看第一个程序的输出。",
    cover: "",
    tags: ["文档", "IoT", "工具与方法"],
    url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/get-started/index.html",
  },
  {
    slug: "mdn-domains",
    title: "MDN 域名指南",
    description: "从一个网址看域名的组成、层级和 DNS 解析。",
    cover: "",
    tags: ["文档", "Domain", "Frontend"],
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name",
  },
  ...resources.map(({ slug, title, category, topic, description, href }): ColumnItem => ({
    slug, title, description, cover: "", tags: [category, topic], url: href,
  })),
];
