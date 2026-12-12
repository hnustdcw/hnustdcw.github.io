import type { Nodes, Root } from "mdast";
import ReactMarkdown from "react-markdown";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { ArticleSource } from "./article-format";

function textOf(node: Nodes): string {
  if ("value" in node) return node.value;
  if ("alt" in node) return node.alt ?? "";
  if ("children" in node) return node.children.map(textOf).join("");
  return "";
}

function numberedHeadings(tree: Root) {
  return tree.children.filter(node => node.type === "heading").map((heading, index) => ({
    heading,
    id: `section-${index + 1}`,
    title: textOf(heading),
    depth: heading.depth,
  }));
}

export function markdownSummary(markdown: string) {
  const tree = unified().use(remarkParse).parse(markdown);
  const first = tree.children.find(node => node.type === "paragraph");
  return {
    outline: numberedHeadings(tree).map(({ id, title, depth }) => ({ id, title, depth })),
    excerpt: first ? textOf(first).slice(0, 220) : undefined,
  };
}

function remarkNumberHeadings() {
  return (tree: Root) => {
    for (const { heading, id } of numberedHeadings(tree)) {
      heading.data = { ...heading.data, hProperties: { id } };
    }
  };
}

export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown skipHtml remarkPlugins={[remarkNumberHeadings]}>{markdown}</ReactMarkdown>
    </div>
  );
}

export function ArticleSources({ sources }: { sources: ArticleSource[] }) {
  return sources.length > 0 ? (
    <div className="article-sources">
      <h2>参考资料</h2>
      {sources.map((source, index) => <a key={`${source.href}-${index}`} href={source.href}>{source.label}</a>)}
    </div>
  ) : null;
}
